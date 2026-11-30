package com.clubedolivro.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AtualizarPerfilRequest(

        @NotBlank(message = "O nome é obrigatório")
        @Size(max = 100, message = "O nome deve ter no máximo 100 caracteres")
        String nome,

        @Size(max = 500)
        @Pattern(regexp = "^(?:https?://\\S+)?$", message = "Informe uma URL válida para a foto")
        String fotoPerfilUrl
) {
}
