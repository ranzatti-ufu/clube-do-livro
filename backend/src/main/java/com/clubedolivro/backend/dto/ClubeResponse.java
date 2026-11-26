package com.clubedolivro.backend.dto;

import com.clubedolivro.backend.model.Clube;

import java.util.UUID;

public record ClubeResponse(
        UUID id, String nome, String descricao, UUID organizadorId, LivroPorIsbnResponse primeiraLeitura
) {

    public static ClubeResponse from(Clube clube) {
        return new ClubeResponse(
                clube.getId(),
                clube.getNome(),
                clube.getDescricao(),
                clube.getOrganizador().getId(),
                LivroPorIsbnResponse.from(clube.getPrimeiraLeitura())
        );
    }
}
