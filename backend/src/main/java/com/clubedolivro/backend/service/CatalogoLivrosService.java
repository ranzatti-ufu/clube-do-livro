package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.LivroPorIsbnResponse;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.stream.Stream;

@Service
public class CatalogoLivrosService {

    private final RestClient catalogo;
    private final RestClient catalogoAlternativo;

    public CatalogoLivrosService() {
        HttpClient cliente = HttpClient.newBuilder()
                .followRedirects(HttpClient.Redirect.NORMAL)
                .connectTimeout(Duration.ofSeconds(4))
                .build();
        JdkClientHttpRequestFactory requisicoes = new JdkClientHttpRequestFactory(cliente);
        requisicoes.setReadTimeout(Duration.ofSeconds(5));
        this.catalogo = RestClient.builder()
                .baseUrl("https://openlibrary.org")
                .requestFactory(requisicoes)
                .defaultHeader("Accept", "application/json")
                .defaultHeader("User-Agent", "ClubeDoLivro-PDS/1.0")
                .build();
        this.catalogoAlternativo = catalogo.mutate().baseUrl("https://brasilapi.com.br").build();
    }

    public LivroPorIsbnResponse buscarPorIsbn(String entrada) {
        String isbn = normalizarIsbn(entrada);
        String isbn13 = comoIsbn13(isbn);
        List<String> formatos = List.of(isbn);
        if (isbn.length() == 10) {
            formatos = List.of(isbn, isbn13);
        } else if (isbn.startsWith("978")) {
            String base = isbn.substring(3, 12);
            formatos = List.of(isbn, base + digitoIsbn10(base));
        }

        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<LivroPorIsbnResponse>> consultas = new ArrayList<>();
            for (String formato : formatos) {
                consultas.add(executor.submit(() -> consultarOpenLibrary(isbn, formato)));
            }
            consultas.add(executor.submit(() -> consultarBrasilApi(isbn, isbn13)));

            RestClientException falha = null;
            LivroPorIsbnResponse melhorEdicao = null;
            long maiorPontuacao = 0;
            for (Future<LivroPorIsbnResponse> consulta : consultas) {
                try {
                    LivroPorIsbnResponse edicao = consulta.get();
                    if (edicao == null) continue;

                    long pontuacao = contarCamposPreenchidos(edicao);
                    if (pontuacao > maiorPontuacao) {
                        melhorEdicao = edicao;
                        maiorPontuacao = pontuacao;
                    }
                } catch (ExecutionException erro) {
                    if (!(erro.getCause() instanceof RestClientException falhaDaFonte)) {
                        throw new IllegalStateException("Falha ao consultar o catálogo", erro.getCause());
                    }
                    falha = falhaDaFonte;
                }
            }
            if (melhorEdicao != null) return melhorEdicao;
            if (falha != null) throw catalogoIndisponivel(falha);
        } catch (InterruptedException erro) {
            Thread.currentThread().interrupt();
            throw catalogoIndisponivel(erro);
        }
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Livro não encontrado pelo ISBN");
    }

    private LivroPorIsbnResponse consultarOpenLibrary(String isbn, String formato) {
        Edicao edicao = consultar(catalogo, "/isbn/{isbn}.json", formato, Edicao.class);
        if (edicao == null || limitar(edicao.title(), 300) == null) return null;
        return montarEdicao(isbn, formato, edicao);
    }

    private LivroPorIsbnResponse consultarBrasilApi(String isbn, String isbn13) {
        EdicaoBrasil edicao = consultar(catalogoAlternativo, "/api/isbn/v1/{isbn}", isbn13, EdicaoBrasil.class);
        if (edicao == null || limitar(edicao.title(), 300) == null) return null;

        return new LivroPorIsbnResponse(
                isbn, limitar(edicao.title(), 300), autores(edicao.authors()),
                limitar(edicao.publisher(), 200), null,
                edicao.year() == null ? null : edicao.year().toString(), null,
                paginasValidas(edicao.paginas()), limitar(edicao.synopsis(), 4000), List.of()
        );
    }

    private static long contarCamposPreenchidos(LivroPorIsbnResponse livro) {
        return Stream.of(livro.titulo(), livro.autor(), livro.editora(), livro.capaId(),
                        livro.publicacao(), livro.idioma(), livro.paginas(), livro.sinopse())
                .filter(Objects::nonNull)
                .count();
    }

    private static <T> T consultar(RestClient fonte, String caminho, String isbn, Class<T> tipo) {
        try {
            return fonte.get().uri(caminho, isbn).retrieve().body(tipo);
        } catch (RestClientResponseException erro) {
            if (erro.getStatusCode() == HttpStatus.NOT_FOUND) return null;
            throw erro;
        }
    }

    private LivroPorIsbnResponse montarEdicao(String isbn, String isbnEncontrado, Edicao edicao) {
        List<Long> capas = edicao.covers() == null ? List.of() : edicao.covers().stream()
                .filter(id -> id != null && id > 0)
                .distinct()
                .toList();

        return new LivroPorIsbnResponse(
                isbn,
                limitar(edicao.title(), 300),
                buscarAutor(isbnEncontrado),
                edicao.publishers() == null || edicao.publishers().isEmpty()
                        ? null : limitar(edicao.publishers().getFirst(), 200),
                capas.isEmpty() ? null : capas.getFirst(),
                limitar(edicao.publicacao(), 80),
                idioma(edicao.languages()),
                paginasValidas(edicao.paginas()),
                sinopse(edicao.description()),
                capas
        );
    }

    private String buscarAutor(String isbn) {
        try {
            Busca busca = catalogo.get().uri(uri -> uri.path("/search.json")
                            .queryParam("q", "isbn:" + isbn)
                            .queryParam("fields", "author_name")
                            .queryParam("limit", 1)
                            .build())
                    .retrieve().body(Busca.class);
            if (busca == null || busca.docs() == null || busca.docs().isEmpty()) {
                return null;
            }
            return autores(busca.docs().getFirst().autores());
        } catch (RestClientException erro) {
            return null;
        }
    }

    public static String normalizarIsbn(String entrada) {
        String isbn = entrada.replaceAll("[\\s-]", "").toUpperCase(Locale.ROOT);
        if (isbn.matches("[0-9]{9}[0-9X]")) {
            if (isbn.charAt(9) == digitoIsbn10(isbn.substring(0, 9))) return isbn;
        }
        if (isbn.matches("97[89][0-9]{10}")) {
            if (isbn.charAt(12) - '0' == digitoIsbn13(isbn.substring(0, 12))) return isbn;
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um ISBN-10 ou ISBN-13 válido");
    }

    private static String comoIsbn13(String isbn) {
        if (isbn.length() == 13) return isbn;

        String prefixo = "978" + isbn.substring(0, 9);
        return prefixo + digitoIsbn13(prefixo);
    }

    private static char digitoIsbn10(String base) {
        int soma = 0;
        for (int indice = 0; indice < base.length(); indice++) {
            soma += (base.charAt(indice) - '0') * (10 - indice);
        }
        int digito = (11 - soma % 11) % 11;
        return digito == 10 ? 'X' : (char) ('0' + digito);
    }

    private static int digitoIsbn13(String prefixo) {
        int soma = 0;
        for (int indice = 0; indice < prefixo.length(); indice++) {
            soma += (prefixo.charAt(indice) - '0') * (indice % 2 == 0 ? 1 : 3);
        }
        return (10 - soma % 10) % 10;
    }

    private static Integer paginasValidas(Integer paginas) {
        return paginas != null && paginas > 0 ? paginas : null;
    }

    private static String autores(List<String> nomes) {
        if (nomes == null) return null;
        return limitar(String.join(", ", nomes.stream().filter(nome -> nome != null && !nome.isBlank()).toList()), 300);
    }

    private static String limitar(String valor, int maximo) {
        if (valor == null || valor.isBlank()) return null;
        String texto = valor.strip();
        return texto.length() <= maximo ? texto : texto.substring(0, maximo).stripTrailing();
    }

    private static String idioma(List<Chave> idiomas) {
        if (idiomas == null || idiomas.isEmpty()) return null;
        String chave = idiomas.getFirst().key();
        if (chave == null || !chave.matches("/languages/[a-z]{3}")) return null;
        String codigo = chave.substring("/languages/".length());
        Locale idioma = Arrays.stream(Locale.getISOLanguages())
                .map(Locale::forLanguageTag)
                .filter(locale -> locale.getISO3Language().equals(codigo))
                .findFirst().orElseGet(() -> Locale.forLanguageTag(codigo));
        return limitar(idioma.getDisplayLanguage(Locale.forLanguageTag("pt-BR")), 80);
    }

    private static String sinopse(Object descricao) {
        if (descricao instanceof String texto) return limitar(texto, 4000);
        if (descricao instanceof Map<?, ?> objeto && objeto.get("value") instanceof String texto) {
            return limitar(texto, 4000);
        }
        return null;
    }

    private static ResponseStatusException catalogoIndisponivel(Exception erro) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Catálogo de livros indisponível", erro);
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Edicao(
            String title, List<String> publishers, List<Long> covers,
            @JsonProperty("publish_date") String publicacao,
            @JsonProperty("number_of_pages") Integer paginas,
            List<Chave> languages, Object description
    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record EdicaoBrasil(
            String title, List<String> authors, String publisher, Integer year,
            @JsonProperty("page_count") Integer paginas, String synopsis
    ) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Chave(String key) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Busca(List<Obra> docs) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Obra(@JsonProperty("author_name") List<String> autores) {
    }
}
