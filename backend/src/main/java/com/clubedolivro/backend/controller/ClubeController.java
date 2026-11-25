package com.clubedolivro.backend.controller;

import com.clubedolivro.backend.dto.AdicionarClubeMembroRequest;
import com.clubedolivro.backend.dto.ClubeMembroResponse;
import com.clubedolivro.backend.dto.ClubeRequest;
import com.clubedolivro.backend.dto.ClubeResponse;
import com.clubedolivro.backend.service.ClubeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/clubes")
public class
ClubeController {

    private final ClubeService clubeService;

    public ClubeController(ClubeService clubeService) {
        this.clubeService = clubeService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClubeResponse criar(
            @RequestHeader("X-Usuario-Id") UUID usuarioId,
            @Valid @RequestBody ClubeRequest request
    ) {
        return clubeService.criar(usuarioId, request);
    }

    @GetMapping("/{id}")
    public ClubeResponse consultar(@PathVariable UUID id) {
        return clubeService.consultar(id);
    }

    @PutMapping("/{id}")
    public ClubeResponse atualizar(
            @PathVariable UUID id,
            @RequestHeader("X-Usuario-Id") UUID usuarioId,
            @Valid @RequestBody ClubeRequest request
    ) {
        return clubeService.atualizar(id, usuarioId, request);
    }

    @GetMapping("/{id}/membros")
    public List<ClubeMembroResponse> listarMembros(
            @PathVariable UUID id,
            @RequestHeader("X-Usuario-Id") UUID usuarioId
    ) {
        return clubeService.listarMembros(id, usuarioId);
    }

    @PostMapping("/{id}/membros")
    @ResponseStatus(HttpStatus.CREATED)
    public ClubeMembroResponse adicionarMembro(
            @PathVariable UUID id,
            @RequestHeader("X-Usuario-Id") UUID usuarioId,
            @Valid @RequestBody AdicionarClubeMembroRequest request
    ) {
        return clubeService.adicionarMembro(id, usuarioId, request);
    }

    @DeleteMapping("/{id}/membros/{membroUsuarioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerMembro(
            @PathVariable UUID id,
            @RequestHeader("X-Usuario-Id") UUID usuarioId,
            @PathVariable UUID membroUsuarioId
    ) {
        clubeService.removerMembro(id, usuarioId, membroUsuarioId);
    }
}
