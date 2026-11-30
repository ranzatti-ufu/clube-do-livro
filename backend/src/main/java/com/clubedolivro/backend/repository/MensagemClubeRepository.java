package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.MensagemClube;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MensagemClubeRepository extends JpaRepository<MensagemClube, UUID> {

    @EntityGraph(attributePaths = "autor")
    List<MensagemClube> findAllByClube_IdOrderByCriadaEmAscIdAsc(UUID clubeId);
}
