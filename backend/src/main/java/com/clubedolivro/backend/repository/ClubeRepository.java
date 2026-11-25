package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.Clube;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClubeRepository extends JpaRepository<Clube, UUID> {

    List<Clube> findAllByOrganizador_IdOrderByNomeAscIdAsc(UUID organizadorId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select clube from Clube clube where clube.id = :id")
    Optional<Clube> findByIdForUpdate(@Param("id") UUID id);
}
