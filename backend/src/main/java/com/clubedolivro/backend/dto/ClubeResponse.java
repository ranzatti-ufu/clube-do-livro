package com.clubedolivro.backend.dto;

import com.clubedolivro.backend.model.Clube;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.UUID;

public record ClubeResponse(
        UUID id, String nome, String descricao, UUID organizadorId, LivroPorIsbnResponse primeiraLeitura,
        @JsonInclude(JsonInclude.Include.NON_NULL) String organizadorNome
) {

    public static ClubeResponse from(Clube clube) {
        return from(clube, null);
    }

    public static ClubeResponse from(Clube clube, String organizadorNome) {
        return new ClubeResponse(
                clube.getId(),
                clube.getNome(),
                clube.getDescricao(),
                clube.getOrganizador().getId(),
                LivroPorIsbnResponse.from(clube.getPrimeiraLeitura()),
                organizadorNome
        );
    }
}
