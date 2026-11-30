package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.AvaliacaoLivro;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AvaliacaoLivroRepository extends JpaRepository<AvaliacaoLivro, UUID> {

    @EntityGraph(attributePaths = {"leitor", "leitura"})
    List<AvaliacaoLivro> findAllByLeitura_Clube_IdOrderByIdAsc(UUID clubeId);
    Optional<AvaliacaoLivro> findByLeitura_IdAndLeitor_Id(UUID leituraId, UUID leitorId);
}
