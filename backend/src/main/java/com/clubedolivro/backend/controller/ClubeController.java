package com.clubedolivro.backend.controller;

import com.clubedolivro.backend.dto.AdicionarClubeMembroRequest;
import com.clubedolivro.backend.dto.ClubeMembroResponse;
import com.clubedolivro.backend.dto.ClubeRequest;
import com.clubedolivro.backend.dto.ClubeResponse;
import com.clubedolivro.backend.dto.ContaClubeResponse;
import com.clubedolivro.backend.dto.LivroPorIsbnResponse;
import com.clubedolivro.backend.service.CatalogoLivrosService;
import com.clubedolivro.backend.service.ClubeService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/clubes")
public class ClubeController {

    private final ClubeService clubeService;
    private final CatalogoLivrosService catalogoLivrosService;

    public ClubeController(ClubeService clubeService, CatalogoLivrosService catalogoLivrosService) {
        this.clubeService = clubeService;
        this.catalogoLivrosService = catalogoLivrosService;
    }

    @GetMapping("/livros/isbn/{isbn}")
    public LivroPorIsbnResponse buscarLivro(@PathVariable String isbn) {
        return catalogoLivrosService.buscarPorIsbn(isbn);
    }

    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }

    @GetMapping("/conta")
    public ContaClubeResponse consultarConta(Principal solicitante) {
        return clubeService.consultarConta(usuarioId(solicitante));
    }

    @GetMapping
    public List<ClubeResponse> listar(Principal solicitante) {
        return clubeService.listarDoOrganizador(usuarioId(solicitante));
    }

    @GetMapping("/participacoes")
    public List<ClubeResponse> listarParticipacoes(Principal solicitante) {
        return clubeService.listarParticipacoes(usuarioId(solicitante));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ClubeResponse criar(
            Principal solicitante,
            @Valid @RequestBody ClubeRequest request
    ) {
        return clubeService.criar(usuarioId(solicitante), request);
    }

    @GetMapping("/{id}")
    public ClubeResponse consultar(@PathVariable UUID id) {
        return clubeService.consultar(id);
    }

    @PutMapping("/{id}")
    public ClubeResponse atualizar(
            @PathVariable UUID id,
            Principal solicitante,
            @Valid @RequestBody ClubeRequest request
    ) {
        return clubeService.atualizar(id, usuarioId(solicitante), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(
            @PathVariable UUID id,
            Principal solicitante,
            @Valid @RequestBody ConfirmacaoExclusao request
    ) {
        clubeService.excluir(id, usuarioId(solicitante), request.nome());
    }

    public record ConfirmacaoExclusao(@NotBlank @Size(max = 100) String nome) {
    }

    @GetMapping("/{id}/membros")
    public List<ClubeMembroResponse> listarMembros(
            @PathVariable UUID id,
            Principal solicitante
    ) {
        return clubeService.listarMembros(id, usuarioId(solicitante));
    }

    @GetMapping("/{id}/membros/sugestoes")
    public List<String> sugerirEmailsDeMembros(
            @PathVariable UUID id,
            Principal solicitante,
            @RequestParam String email
    ) {
        return clubeService.sugerirEmailsDeMembros(id, usuarioId(solicitante), email);
    }

    @PostMapping("/{id}/membros")
    @ResponseStatus(HttpStatus.CREATED)
    public ClubeMembroResponse adicionarMembro(
            @PathVariable UUID id,
            Principal solicitante,
            @Valid @RequestBody AdicionarClubeMembroRequest request
    ) {
        return clubeService.adicionarMembro(id, usuarioId(solicitante), request);
    }

    @DeleteMapping("/{id}/membros/{membroUsuarioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerMembro(
            @PathVariable UUID id,
            Principal solicitante,
            @PathVariable UUID membroUsuarioId
    ) {
        clubeService.removerMembro(id, usuarioId(solicitante), membroUsuarioId);
    }

    private UUID usuarioId(Principal solicitante) {
        return UUID.fromString(solicitante.getName());
    }
}
