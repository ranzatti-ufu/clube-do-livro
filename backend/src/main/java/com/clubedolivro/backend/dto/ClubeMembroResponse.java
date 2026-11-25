package com.clubedolivro.backend.dto;

import com.clubedolivro.backend.model.ClubeMembro;
import com.clubedolivro.backend.model.Usuario;

import java.util.UUID;

public record ClubeMembroResponse(UUID usuarioId, String nome, String email) {

    public static ClubeMembroResponse from(ClubeMembro membro) {
        Usuario usuario = membro.getUsuario();
        return new ClubeMembroResponse(usuario.getId(), usuario.getNome(), usuario.getEmail());
    }
}
