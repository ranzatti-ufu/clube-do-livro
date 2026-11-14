package com.clubedolivro.backend.dto;

import com.clubedolivro.backend.model.Usuario;

import java.util.UUID;

public record PerfilUsuarioResponse(
        UUID id,
        String nome,
        String email,
        String fotoPerfilUrl
) {
    public static PerfilUsuarioResponse from(Usuario usuario) {
        return new PerfilUsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getFotoPerfilUrl()
        );
    }
}