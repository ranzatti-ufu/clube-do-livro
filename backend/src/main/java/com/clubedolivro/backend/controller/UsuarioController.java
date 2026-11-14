package com.clubedolivro.backend.controller;

import com.clubedolivro.backend.dto.AtualizarFotoPerfilRequest;
import com.clubedolivro.backend.dto.AtualizarPerfilRequest;
import com.clubedolivro.backend.dto.CadastroUsuarioRequest;
import com.clubedolivro.backend.dto.PerfilUsuarioResponse;
import com.clubedolivro.backend.dto.UsuarioResponse;
import com.clubedolivro.backend.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResponse cadastrar(
            @Valid @RequestBody CadastroUsuarioRequest request
    ) {
        return usuarioService.cadastrar(request);
    }

    @GetMapping("/{id}/perfil")
    public PerfilUsuarioResponse consultarPerfil(@PathVariable UUID id) {
        return usuarioService.consultarPerfil(id);
    }

    @PutMapping("/{id}/perfil")
    public PerfilUsuarioResponse atualizarPerfil(
            @PathVariable UUID id,
            @RequestHeader("X-Usuario-Id") UUID usuarioSolicitanteId,
            @Valid @RequestBody AtualizarPerfilRequest request
    ) {
        return usuarioService.atualizarPerfil(
                id,
                usuarioSolicitanteId,
                request
        );
    }

    @PutMapping("/{id}/perfil/foto")
    public PerfilUsuarioResponse atualizarFotoPerfil(
            @PathVariable UUID id,
            @RequestHeader("X-Usuario-Id") UUID usuarioSolicitanteId,
            @Valid @RequestBody AtualizarFotoPerfilRequest request
    ) {
        return usuarioService.atualizarFotoPerfil(
                id,
                usuarioSolicitanteId,
                request
        );
    }
}
