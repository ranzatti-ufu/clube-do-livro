package com.clubedolivro.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record PrimeiraLeituraRequest(
        @Size(max = 40) String isbn,
        @NotBlank @Size(max = 300) String titulo,
        @Size(max = 300) String autor,
        @Size(max = 200) String editora,
        @Positive Long capaId,
        @Size(max = 80) String publicacao,
        @Size(max = 80) String idioma,
        @Positive Integer paginas,
        @Size(max = 4000) String sinopse
) {
}
