package com.clubedolivro.backend.dto;

import com.clubedolivro.backend.model.PrimeiraLeitura;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

public record LivroPorIsbnResponse(
        String isbn, String titulo, String autor, String editora, Long capaId,
        String publicacao, String idioma, Integer paginas, String sinopse,
        @JsonInclude(JsonInclude.Include.NON_EMPTY) List<Long> capasDisponiveis
) {

    public static LivroPorIsbnResponse from(PrimeiraLeitura leitura) {
        if (leitura == null) {
            return null;
        }
        return new LivroPorIsbnResponse(
                leitura.getIsbn(), leitura.getTitulo(), leitura.getAutor(), leitura.getEditora(), leitura.getCapaId(),
                leitura.getPublicacao(), leitura.getIdioma(), leitura.getPaginas(), leitura.getSinopse(), List.of()
        );
    }
}
