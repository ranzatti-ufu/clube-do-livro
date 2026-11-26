package com.clubedolivro.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClubeRequest(
        @NotBlank(message = "O nome do clube é obrigatório")
        @Size(max = 100, message = "O nome do clube deve ter no máximo 100 caracteres")
        String nome,

        @NotBlank(message = "A descrição do clube é obrigatória")
        @Size(max = 1000, message = "A descrição do clube deve ter no máximo 1000 caracteres")
        String descricao,

        @Valid PrimeiraLeituraRequest primeiraLeitura
) {
}
