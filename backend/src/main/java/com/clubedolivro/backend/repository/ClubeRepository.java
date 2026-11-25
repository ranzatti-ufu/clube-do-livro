package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.Clube;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ClubeRepository extends JpaRepository<Clube, UUID> {
}
