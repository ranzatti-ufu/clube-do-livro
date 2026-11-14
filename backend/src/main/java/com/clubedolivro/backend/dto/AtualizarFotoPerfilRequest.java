package com.clubedolivro.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AtualizarFotoPerfilRequest(

        @NotBlank(message = "A URL da foto é obrigatória")
        @Size(max = 500, message = "A URL da foto deve ter no máximo 500 caracteres")
        @Pattern(
                regexp = "^https?://.+",
                message = "Informe uma URL válida para a foto"
        )
        String fotoPerfilUrl
) {
}