package com.clubedolivro.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

public record AtividadesDoClube(
        List<Sugestao> sugestoes,
        List<Votacao> votacoes,
        List<Encontro> encontros,
        List<Mensagem> mensagens,
        List<Leitura> historico,
        List<OrigemLeitura> leiturasParaConcluir
) {
    public record NovaSugestao(
            @NotBlank @Size(max = 300) String titulo,
            @Size(max = 300) String autor,
            @Size(max = 40) String isbn
    ) {}

    public record Sugestao(UUID id, String titulo, String autor, String isbn, String sugeridoPor, boolean podeRemover) {}

    public record AbrirVotacao(@NotNull YearMonth mes) {}

    public record RegistrarVoto(@NotNull UUID sugestaoId) {}

    public record EncerrarVotacao(UUID vencedoraId) {}

    public record Opcao(UUID id, String titulo, String autor, long votos) {}

    public record Votacao(
            UUID id, YearMonth mes, boolean aberta, UUID meuVotoId, UUID vencedoraId, List<Opcao> opcoes
    ) {}

    public record DadosEncontro(
            @NotBlank @Size(max = 150) String titulo,
            @NotNull OffsetDateTime dataHora,
            @NotBlank @Size(max = 255) String local,
            @Size(max = 1000) String descricao
    ) {}

    public record Encontro(UUID id, String titulo, OffsetDateTime dataHora, String local, String descricao) {}

    public record NovaMensagem(
            @NotBlank @Size(max = 2000) String texto,
            @Positive Integer capitulo,
            boolean spoiler
    ) {}

    public record Mensagem(UUID id, String autor, String texto, Integer capitulo, boolean spoiler, Instant criadaEm) {}

    public record OrigemLeitura(String chave, String titulo, String autor) {}

    public record ConcluirLeitura(
            @NotBlank @Size(max = 80) String chave,
            @NotNull @PastOrPresent LocalDate concluidaEm
    ) {}

    public record DadosAvaliacao(@Min(1) @Max(5) int nota, @Size(max = 2000) String resenha) {}

    public record Avaliacao(String autor, boolean minha, int nota, String resenha) {}

    public record Leitura(
            UUID id, String titulo, String autor, LocalDate concluidaEm, List<Avaliacao> avaliacoes
    ) {}
}
