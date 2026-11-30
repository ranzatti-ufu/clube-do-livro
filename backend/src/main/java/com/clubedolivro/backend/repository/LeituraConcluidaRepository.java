package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.LeituraConcluida;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface LeituraConcluidaRepository extends JpaRepository<LeituraConcluida, UUID> {

    List<LeituraConcluida> findAllByClube_IdOrderByConcluidaEmDescIdAsc(UUID clubeId);
    Optional<LeituraConcluida> findByIdAndClube_Id(UUID id, UUID clubeId);
    boolean existsByClube_IdAndChaveOrigem(UUID clubeId, String chaveOrigem);
}
