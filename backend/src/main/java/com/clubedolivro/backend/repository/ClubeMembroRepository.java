package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.ClubeMembro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClubeMembroRepository extends JpaRepository<ClubeMembro, UUID> {

    List<ClubeMembro> findAllByClube_IdOrderByUsuario_NomeAsc(UUID clubeId);

    boolean existsByClube_IdAndUsuario_Id(UUID clubeId, UUID usuarioId);

    Optional<ClubeMembro> findByClube_IdAndUsuario_Id(UUID clubeId, UUID usuarioId);
}
