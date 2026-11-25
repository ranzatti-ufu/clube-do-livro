package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.ClubeMembro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ClubeMembroRepository extends JpaRepository<ClubeMembro, UUID> {
}
