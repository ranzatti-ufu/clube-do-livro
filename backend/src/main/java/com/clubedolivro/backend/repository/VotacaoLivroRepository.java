package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.VotacaoLivro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface VotacaoLivroRepository extends JpaRepository<VotacaoLivro, UUID> {

    List<VotacaoLivro> findAllByClube_IdOrderByMesDesc(UUID clubeId);
    Optional<VotacaoLivro> findByIdAndClube_Id(UUID id, UUID clubeId);
    boolean existsByClube_IdAndEncerradaEmIsNull(UUID clubeId);
    boolean existsByClube_IdAndMes(UUID clubeId, LocalDate mes);
}
