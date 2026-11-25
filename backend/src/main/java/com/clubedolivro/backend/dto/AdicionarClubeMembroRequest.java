package com.clubedolivro.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdicionarClubeMembroRequest(
        @NotBlank(message = "O e-mail do membro é obrigatório")
        @Email(message = "Informe um e-mail válido")
        @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres")
        String email
) {
}
