package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.EncontroClube;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EncontroClubeRepository extends JpaRepository<EncontroClube, UUID> {

    List<EncontroClube> findAllByClube_IdOrderByDataHoraAscIdAsc(UUID clubeId);
    Optional<EncontroClube> findByIdAndClube_Id(UUID id, UUID clubeId);
}
