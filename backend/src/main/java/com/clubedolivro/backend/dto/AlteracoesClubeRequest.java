package com.clubedolivro.backend.dto;

import com.clubedolivro.backend.dto.AtividadesDoClube.*;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

public record AlteracoesClubeRequest(
        @NotNull UUID loteId,
        @Valid ClubeRequest clube,
        @Size(max = 100) String confirmarExclusao,
        @NotNull @Size(max = 100) List<@NotNull @Valid Operacao> operacoes
) {
    @JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "tipo")
    @JsonSubTypes({
        @JsonSubTypes.Type(value = AdicionarMembro.class, name = "adicionarMembro"),
        @JsonSubTypes.Type(value = RemoverMembro.class, name = "removerMembro"),
        @JsonSubTypes.Type(value = SugerirLivro.class, name = "sugerirLivro"),
        @JsonSubTypes.Type(value = RemoverSugestao.class, name = "removerSugestao"),
        @JsonSubTypes.Type(value = AbrirRodada.class, name = "abrirRodada"),
        @JsonSubTypes.Type(value = Votar.class, name = "votar"),
        @JsonSubTypes.Type(value = EncerrarRodada.class, name = "encerrarRodada"),
        @JsonSubTypes.Type(value = NovoEncontro.class, name = "novoEncontro"),
        @JsonSubTypes.Type(value = EditarEncontro.class, name = "editarEncontro"),
        @JsonSubTypes.Type(value = RemoverEncontro.class, name = "removerEncontro"),
        @JsonSubTypes.Type(value = PublicarMensagem.class, name = "publicarMensagem"),
        @JsonSubTypes.Type(value = RegistrarLeitura.class, name = "registrarLeitura"),
        @JsonSubTypes.Type(value = AvaliarLeitura.class, name = "avaliarLeitura")
    })
    public sealed interface Operacao permits
            AdicionarMembro, RemoverMembro, SugerirLivro, RemoverSugestao, AbrirRodada, Votar, EncerrarRodada,
            NovoEncontro, EditarEncontro, RemoverEncontro, PublicarMensagem, RegistrarLeitura, AvaliarLeitura {}

    public record AdicionarMembro(@NotNull @Valid AdicionarClubeMembroRequest dados) implements Operacao {}

    public record RemoverMembro(@NotNull UUID itemId) implements Operacao {}

    public record SugerirLivro(@NotNull @Valid NovaSugestao dados) implements Operacao {}

    public record RemoverSugestao(@NotNull UUID itemId) implements Operacao {}

    public record AbrirRodada(@NotNull @Valid AbrirVotacao dados) implements Operacao {}

    public record Votar(@NotNull UUID itemId, @NotNull @Valid RegistrarVoto dados) implements Operacao {}

    public record EncerrarRodada(@NotNull UUID itemId, @NotNull @Valid EncerrarVotacao dados) implements Operacao {}

    public record NovoEncontro(@NotNull @Valid DadosEncontro dados) implements Operacao {}

    public record EditarEncontro(@NotNull UUID itemId, @NotNull @Valid DadosEncontro dados) implements Operacao {}

    public record RemoverEncontro(@NotNull UUID itemId) implements Operacao {}

    public record PublicarMensagem(@NotNull @Valid NovaMensagem dados) implements Operacao {}

    public record RegistrarLeitura(@NotNull @Valid ConcluirLeitura dados) implements Operacao {}

    public record AvaliarLeitura(@NotNull UUID itemId, @NotNull @Valid DadosAvaliacao dados) implements Operacao {}
}
