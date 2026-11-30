package com.clubedolivro.backend.controller;

import com.clubedolivro.backend.dto.AlteracoesClubeRequest;
import com.clubedolivro.backend.dto.AtividadesDoClube;
import com.clubedolivro.backend.dto.AtividadesDoClube.*;
import com.clubedolivro.backend.service.AlteracoesClubeService;
import com.clubedolivro.backend.service.AtividadesClubeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/clubes/{clubeId}")
public class AtividadesClubeController {

    private final AtividadesClubeService atividades;
    private final AlteracoesClubeService alteracoes;

    public AtividadesClubeController(AtividadesClubeService atividades, AlteracoesClubeService alteracoes) {
        this.atividades = atividades;
        this.alteracoes = alteracoes;
    }

    @PostMapping("/alteracoes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void salvarAlteracoes(
            @PathVariable UUID clubeId, Principal solicitante,
            @Valid @RequestBody AlteracoesClubeRequest dados
    ) {
        alteracoes.salvar(clubeId, usuarioId(solicitante), dados);
    }

    @GetMapping("/atividades")
    public AtividadesDoClube consultar(@PathVariable UUID clubeId, Principal solicitante) {
        return atividades.consultar(clubeId, usuarioId(solicitante));
    }

    @PostMapping("/sugestoes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void sugerir(
            @PathVariable UUID clubeId, Principal solicitante,
            @Valid @RequestBody NovaSugestao dados
    ) {
        atividades.sugerir(clubeId, usuarioId(solicitante), dados);
    }

    @PostMapping("/votacoes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void abrirVotacao(
            @PathVariable UUID clubeId, Principal solicitante,
            @Valid @RequestBody AbrirVotacao dados
    ) {
        atividades.abrirVotacao(clubeId, usuarioId(solicitante), dados.mes());
    }

    @PostMapping("/votacoes/{itemId}/votos")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void votar(
            @PathVariable UUID clubeId, @PathVariable UUID itemId, Principal solicitante,
            @Valid @RequestBody RegistrarVoto dados
    ) {
        atividades.votar(clubeId, usuarioId(solicitante), itemId, dados.sugestaoId());
    }

    @PostMapping("/votacoes/{itemId}/encerramento")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void encerrarVotacao(
            @PathVariable UUID clubeId, @PathVariable UUID itemId, Principal solicitante,
            @Valid @RequestBody EncerrarVotacao dados
    ) {
        atividades.encerrarVotacao(clubeId, usuarioId(solicitante), itemId, dados.vencedoraId());
    }

    @PostMapping("/encontros")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void criarEncontro(
            @PathVariable UUID clubeId, Principal solicitante,
            @Valid @RequestBody DadosEncontro dados
    ) {
        atividades.criarEncontro(clubeId, usuarioId(solicitante), dados);
    }

    @PutMapping("/encontros/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editarEncontro(
            @PathVariable UUID clubeId, @PathVariable UUID itemId, Principal solicitante,
            @Valid @RequestBody DadosEncontro dados
    ) {
        atividades.editarEncontro(clubeId, usuarioId(solicitante), itemId, dados);
    }

    @DeleteMapping("/encontros/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerEncontro(
            @PathVariable UUID clubeId, @PathVariable UUID itemId, Principal solicitante
    ) {
        atividades.removerEncontro(clubeId, usuarioId(solicitante), itemId);
    }

    @PostMapping("/forum")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void publicarMensagem(
            @PathVariable UUID clubeId, Principal solicitante,
            @Valid @RequestBody NovaMensagem dados
    ) {
        atividades.publicarMensagem(clubeId, usuarioId(solicitante), dados);
    }

    @PostMapping("/historico")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void concluirLeitura(
            @PathVariable UUID clubeId, Principal solicitante,
            @Valid @RequestBody ConcluirLeitura dados
    ) {
        atividades.concluirLeitura(clubeId, usuarioId(solicitante), dados);
    }

    @PutMapping("/historico/{itemId}/avaliacao")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void avaliar(
            @PathVariable UUID clubeId, @PathVariable UUID itemId, Principal solicitante,
            @Valid @RequestBody DadosAvaliacao dados
    ) {
        atividades.avaliar(clubeId, usuarioId(solicitante), itemId, dados);
    }

    private static UUID usuarioId(Principal solicitante) {
        return UUID.fromString(solicitante.getName());
    }
}
