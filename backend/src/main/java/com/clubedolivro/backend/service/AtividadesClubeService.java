package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.AtividadesDoClube;
import com.clubedolivro.backend.dto.AtividadesDoClube.*;
import com.clubedolivro.backend.model.*;
import com.clubedolivro.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class AtividadesClubeService {

    private final ClubeService clubes;
    private final UsuarioRepository usuarios;
    private final SugestaoLivroRepository sugestoes;
    private final VotacaoLivroRepository votacoes;
    private final VotoLivroRepository votos;
    private final EncontroClubeRepository encontros;
    private final MensagemClubeRepository mensagens;
    private final LeituraConcluidaRepository leituras;
    private final AvaliacaoLivroRepository avaliacoes;

    public AtividadesClubeService(
            ClubeService clubes,
            UsuarioRepository usuarios,
            SugestaoLivroRepository sugestoes,
            VotacaoLivroRepository votacoes,
            VotoLivroRepository votos,
            EncontroClubeRepository encontros,
            MensagemClubeRepository mensagens,
            LeituraConcluidaRepository leituras,
            AvaliacaoLivroRepository avaliacoes
    ) {
        this.clubes = clubes;
        this.usuarios = usuarios;
        this.sugestoes = sugestoes;
        this.votacoes = votacoes;
        this.votos = votos;
        this.encontros = encontros;
        this.mensagens = mensagens;
        this.leituras = leituras;
        this.avaliacoes = avaliacoes;
    }

    @Transactional(readOnly = true)
    public AtividadesDoClube consultar(UUID clubeId, UUID leitorId) {
        Clube clube = clubes.buscarClubeDoParticipante(clubeId, leitorId, false);
        var rodadas = votacoes.findAllByClube_IdOrderByMesDesc(clubeId);
        var avaliacoesPorLeitura = avaliacoes.findAllByLeitura_Clube_IdOrderByIdAsc(clubeId).stream()
                .collect(Collectors.groupingBy(avaliacao -> avaliacao.getLeitura().getId()));
        var historico = leituras.findAllByClube_IdOrderByConcluidaEmDescIdAsc(clubeId).stream()
                .map(leitura -> new Leitura(leitura.getId(), leitura.getTitulo(), leitura.getAutor(),
                        leitura.getConcluidaEm(), avaliacoesPorLeitura.getOrDefault(leitura.getId(), List.of())
                                .stream().map(avaliacao -> new Avaliacao(avaliacao.getLeitor().getNome(),
                                        leitorId.equals(avaliacao.getLeitor().getId()),
                                        avaliacao.getNota(), avaliacao.getResenha())).toList()))
                .toList();
        return new AtividadesDoClube(
                sugestoes.findAllByClube_IdOrderByTituloAscIdAsc(clubeId).stream()
                        .map(item -> new Sugestao(item.getId(), item.getTitulo(), item.getAutor(), item.getIsbn(),
                                item.getSugeridoPor().getNome(),
                                !item.entrouEmVotacao() && podeGerenciarSugestao(clube, item, leitorId))).toList(),
                rodadas.stream().map(rodada -> dadosDaVotacao(rodada, leitorId)).toList(),
                encontros.findAllByClube_IdOrderByDataHoraAscIdAsc(clubeId).stream()
                        .map(item -> new Encontro(item.getId(), item.getTitulo(), item.getDataHora(),
                                item.getLocal(), item.getDescricao())).toList(),
                mensagens.findAllByClube_IdOrderByCriadaEmAscIdAsc(clubeId).stream()
                        .map(item -> new Mensagem(item.getId(), item.getAutor().getNome(), item.getTexto(),
                                item.getCapitulo(), item.isSpoiler(), item.getCriadaEm())).toList(),
                historico,
                leitorId.equals(clube.getOrganizador().getId()) ? leiturasDisponiveis(clube, rodadas) : List.of()
        );
    }

    public void sugerir(UUID clubeId, UUID leitorId, NovaSugestao dados) {
        Clube clube = clubes.buscarClubeDoParticipante(clubeId, leitorId, true);
        String titulo = dados.titulo().strip();
        String autor = textoOpcional(dados.autor());
        String isbn = textoOpcional(dados.isbn());
        if (sugestoes.existsByClube_IdAndVotacaoIsNullAndTituloIgnoreCaseAndAutorIgnoreCase(clubeId, titulo, autor)) {
            throw conflito("Este livro já foi sugerido para uma próxima votação");
        }
        sugestoes.save(new SugestaoLivro(clube, usuarios.getReferenceById(leitorId), titulo, autor,
                isbn == null ? null : CatalogoLivrosService.normalizarIsbn(isbn)));
    }

    public void removerSugestao(UUID clubeId, UUID leitorId, UUID sugestaoId) {
        Clube clube = clubes.buscarClubeDoParticipante(clubeId, leitorId, true);
        SugestaoLivro sugestao = sugestoes.findByIdAndClube_Id(sugestaoId, clubeId)
                .orElseThrow(() -> naoEncontrado("Sugestão não encontrada no clube"));
        if (!podeGerenciarSugestao(clube, sugestao, leitorId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Somente o autor ou o organizador pode remover a sugestão");
        }
        if (sugestao.entrouEmVotacao()) {
            throw conflito("A sugestão já faz parte de uma votação");
        }
        sugestoes.delete(sugestao);
    }

    private static boolean podeGerenciarSugestao(Clube clube, SugestaoLivro sugestao, UUID leitorId) {
        return leitorId.equals(clube.getOrganizador().getId()) || leitorId.equals(sugestao.getSugeridoPor().getId());
    }

    public void abrirVotacao(UUID clubeId, UUID leitorId, YearMonth mes) {
        Clube clube = clubes.buscarClubeParaAlterarMembros(clubeId, leitorId);
        LocalDate primeiroDia = mes.atDay(1);
        if (votacoes.existsByClube_IdAndEncerradaEmIsNull(clubeId)) {
            throw conflito("Já existe uma votação em andamento");
        }
        if (votacoes.existsByClube_IdAndMes(clubeId, primeiroDia)) {
            throw conflito("Já existe uma votação para esse mês");
        }
        var opcoes = sugestoes.findAllByClube_IdAndVotacaoIsNull(clubeId);
        if (opcoes.isEmpty()) {
            throw conflito("Cadastre pelo menos uma sugestão antes de abrir a votação");
        }
        VotacaoLivro rodada = votacoes.save(new VotacaoLivro(clube, primeiroDia));
        opcoes.forEach(opcao -> opcao.vincularVotacao(rodada));
    }

    public void votar(UUID clubeId, UUID leitorId, UUID votacaoId, UUID sugestaoId) {
        clubes.buscarClubeDoParticipante(clubeId, leitorId, true);
        VotacaoLivro rodada = buscarVotacao(clubeId, votacaoId);
        validarVotacaoAberta(rodada);
        if (votos.existsByVotacao_IdAndLeitor_Id(votacaoId, leitorId)) {
            throw conflito("Você já votou nesta rodada");
        }
        SugestaoLivro sugestao = sugestoes.findByIdAndVotacao_Id(sugestaoId, votacaoId)
                .orElseThrow(() -> naoEncontrado("A sugestão não pertence à votação"));
        votos.save(new VotoLivro(rodada, sugestao, usuarios.getReferenceById(leitorId)));
    }

    public void encerrarVotacao(UUID clubeId, UUID leitorId, UUID votacaoId, UUID vencedoraId) {
        clubes.buscarClubeParaAlterarMembros(clubeId, leitorId);
        VotacaoLivro rodada = buscarVotacao(clubeId, votacaoId);
        validarVotacaoAberta(rodada);
        List<Opcao> opcoes = dadosDaVotacao(rodada, leitorId).opcoes();
        long maiorTotal = opcoes.stream().mapToLong(Opcao::votos).max().orElse(0);
        if (maiorTotal == 0) {
            rodada.encerrar(null);
            return;
        }
        var primeiras = opcoes.stream().filter(opcao -> opcao.votos() == maiorTotal).toList();
        if (primeiras.size() == 1) {
            rodada.encerrar(primeiras.getFirst().id());
            return;
        }
        if (primeiras.stream().noneMatch(opcao -> opcao.id().equals(vencedoraId))) {
            throw conflito("Há um empate. Selecione um dos livros mais votados para desempatar");
        }
        rodada.encerrar(vencedoraId);
    }

    public void criarEncontro(UUID clubeId, UUID leitorId, DadosEncontro dados) {
        Clube clube = clubes.buscarClubeParaAlterarMembros(clubeId, leitorId);
        encontros.save(new EncontroClube(clube, dados.titulo().strip(), dados.dataHora(),
                dados.local().strip(), textoOpcional(dados.descricao())));
    }

    public void editarEncontro(UUID clubeId, UUID leitorId, UUID encontroId, DadosEncontro dados) {
        clubes.buscarClubeParaAlterarMembros(clubeId, leitorId);
        buscarEncontro(clubeId, encontroId).atualizar(dados.titulo().strip(), dados.dataHora(),
                dados.local().strip(), textoOpcional(dados.descricao()));
    }

    public void removerEncontro(UUID clubeId, UUID leitorId, UUID encontroId) {
        clubes.buscarClubeParaAlterarMembros(clubeId, leitorId);
        encontros.delete(buscarEncontro(clubeId, encontroId));
    }

    public void publicarMensagem(UUID clubeId, UUID leitorId, NovaMensagem dados) {
        Clube clube = clubes.buscarClubeDoParticipante(clubeId, leitorId, true);
        mensagens.save(new MensagemClube(clube, usuarios.getReferenceById(leitorId),
                dados.texto().strip(), dados.capitulo(), dados.spoiler()));
    }

    public void concluirLeitura(UUID clubeId, UUID leitorId, ConcluirLeitura dados) {
        Clube clube = clubes.buscarClubeParaAlterarMembros(clubeId, leitorId);
        OrigemLeitura origem = leiturasDisponiveis(clube, votacoes.findAllByClube_IdOrderByMesDesc(clubeId)).stream()
                .filter(item -> item.chave().equals(dados.chave()))
                .findFirst().orElseThrow(() -> conflito("Essa leitura já foi concluída ou não pertence ao clube"));
        leituras.save(new LeituraConcluida(clube, origem.chave(), origem.titulo(), origem.autor(), dados.concluidaEm()));
    }

    public void avaliar(UUID clubeId, UUID leitorId, UUID leituraId, DadosAvaliacao dados) {
        clubes.buscarClubeDoParticipante(clubeId, leitorId, true);
        LeituraConcluida leitura = leituras.findByIdAndClube_Id(leituraId, clubeId)
                .orElseThrow(() -> naoEncontrado("Leitura não encontrada no clube"));
        var existente = avaliacoes.findByLeitura_IdAndLeitor_Id(leituraId, leitorId);
        String resenha = textoOpcional(dados.resenha());
        if (existente.isPresent()) {
            existente.get().atualizar(dados.nota(), resenha);
        } else {
            avaliacoes.save(new AvaliacaoLivro(leitura, usuarios.getReferenceById(leitorId), dados.nota(), resenha));
        }
    }

    private Votacao dadosDaVotacao(VotacaoLivro rodada, UUID leitorId) {
        List<VotoLivro> registrados = votos.findAllByVotacao_Id(rodada.getId());
        var totais = registrados.stream().collect(Collectors.groupingBy(
                voto -> voto.getSugestao().getId(), Collectors.counting()
        ));
        UUID meuVotoId = registrados.stream().filter(voto -> leitorId.equals(voto.getLeitor().getId()))
                .map(voto -> voto.getSugestao().getId()).findFirst().orElse(null);
        List<Opcao> opcoes = sugestoes.findAllByVotacao_IdOrderByTituloAscIdAsc(rodada.getId()).stream()
                .map(item -> new Opcao(item.getId(), item.getTitulo(), item.getAutor(),
                        totais.getOrDefault(item.getId(), 0L)))
                .toList();
        return new Votacao(rodada.getId(), YearMonth.from(rodada.getMes()), rodada.isAberta(),
                meuVotoId, rodada.getVencedoraId(), opcoes);
    }

    private List<OrigemLeitura> leiturasDisponiveis(Clube clube, List<VotacaoLivro> rodadas) {
        List<OrigemLeitura> origens = new ArrayList<>();
        PrimeiraLeitura primeira = clube.getPrimeiraLeitura();
        if (primeira != null) {
            origens.add(new OrigemLeitura("primeira-leitura", primeira.getTitulo(), primeira.getAutor()));
        }
        rodadas.stream()
                .filter(rodada -> rodada.getVencedoraId() != null)
                .map(rodada -> sugestoes.findByIdAndVotacao_Id(rodada.getVencedoraId(), rodada.getId()).orElse(null))
                .filter(Objects::nonNull)
                .map(item -> new OrigemLeitura("sugestao-" + item.getId(), item.getTitulo(), item.getAutor()))
                .forEach(origens::add);
        return origens.stream()
                .filter(origem -> !leituras.existsByClube_IdAndChaveOrigem(clube.getId(), origem.chave())).toList();
    }

    private VotacaoLivro buscarVotacao(UUID clubeId, UUID votacaoId) {
        return votacoes.findByIdAndClube_Id(votacaoId, clubeId)
                .orElseThrow(() -> naoEncontrado("Votação não encontrada no clube"));
    }

    private EncontroClube buscarEncontro(UUID clubeId, UUID encontroId) {
        return encontros.findByIdAndClube_Id(encontroId, clubeId)
                .orElseThrow(() -> naoEncontrado("Encontro não encontrado no clube"));
    }

    private static void validarVotacaoAberta(VotacaoLivro rodada) {
        if (!rodada.isAberta()) {
            throw conflito("A votação já foi encerrada");
        }
    }

    private static String textoOpcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.strip();
    }

    private static ResponseStatusException conflito(String mensagem) {
        return new ResponseStatusException(HttpStatus.CONFLICT, mensagem);
    }

    private static ResponseStatusException naoEncontrado(String mensagem) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, mensagem);
    }
}
