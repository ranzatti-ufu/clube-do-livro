package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.LoteClubeSalvo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.UUID;

public interface LoteClubeSalvoRepository extends JpaRepository<LoteClubeSalvo, UUID> {

    @Modifying
    @Query("delete from LoteClubeSalvo lote where lote.clubeId = :clubeId")
    void excluirLotesDoClube(UUID clubeId);
}
