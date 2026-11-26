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
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class CatalogoLivrosService {

    private final RestClient catalogo;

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
    }

    public LivroPorIsbnResponse buscarPorIsbn(String entrada) {
        String isbn = normalizarIsbn(entrada);
        Edicao edicao;
        try {
            edicao = catalogo.get().uri("/isbn/{isbn}.json", isbn)
                    .retrieve().body(Edicao.class);
        } catch (RestClientResponseException erro) {
            if (erro.getStatusCode().value() == 404) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Livro não encontrado pelo ISBN");
            }
            throw catalogoIndisponivel(erro);
        } catch (RestClientException erro) {
            throw catalogoIndisponivel(erro);
        }

        if (edicao == null || edicao.title() == null || edicao.title().isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Livro não encontrado pelo ISBN");
        }

        List<Long> capas = edicao.covers() == null ? List.of() : edicao.covers().stream()
                .filter(id -> id != null && id > 0)
                .distinct()
                .toList();

        return new LivroPorIsbnResponse(
                isbn,
                limitar(edicao.title(), 300),
                buscarAutor(isbn),
                edicao.publishers() == null || edicao.publishers().isEmpty()
                        ? null : limitar(edicao.publishers().getFirst(), 200),
                capas.isEmpty() ? null : capas.getFirst(),
                limitar(edicao.publicacao(), 80),
                idioma(edicao.languages()),
                edicao.paginas() != null && edicao.paginas() > 0 ? edicao.paginas() : null,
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
            List<String> autores = busca.docs().getFirst().autores();
            return autores == null || autores.isEmpty() ? null : limitar(String.join(", ", autores), 300);
        } catch (RestClientException erro) {
            return null;
        }
    }

    public static String normalizarIsbn(String entrada) {
        String isbn = entrada.replaceAll("[\\s-]", "").toUpperCase(Locale.ROOT);
        if (isbn.matches("[0-9]{9}[0-9X]")) {
            int soma = isbn.charAt(9) == 'X' ? 10 : isbn.charAt(9) - '0';
            for (int indice = 0; indice < 9; indice++) {
                soma += (isbn.charAt(indice) - '0') * (10 - indice);
            }
            if (soma % 11 == 0) return isbn;
        }
        if (isbn.matches("97[89][0-9]{10}")) {
            int soma = 0;
            for (int indice = 0; indice < isbn.length(); indice++) {
                soma += (isbn.charAt(indice) - '0') * (indice % 2 == 0 ? 1 : 3);
            }
            if (soma % 10 == 0) return isbn;
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um ISBN-10 ou ISBN-13 válido");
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

    private static ResponseStatusException catalogoIndisponivel(RestClientException erro) {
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
    private record Chave(String key) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Busca(List<Obra> docs) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record Obra(@JsonProperty("author_name") List<String> autores) {
    }
}
