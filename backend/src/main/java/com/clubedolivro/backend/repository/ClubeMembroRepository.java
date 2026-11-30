package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.Clube;
import com.clubedolivro.backend.model.ClubeMembro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClubeMembroRepository extends JpaRepository<ClubeMembro, UUID> {

    List<ClubeMembro> findAllByClube_IdOrderByUsuario_NomeAsc(UUID clubeId);

    boolean existsByClube_IdAndUsuario_Id(UUID clubeId, UUID usuarioId);

    Optional<ClubeMembro> findByClube_IdAndUsuario_Id(UUID clubeId, UUID usuarioId);

    @Query("""
            select clube from ClubeMembro vinculo
            join vinculo.clube clube
            join fetch clube.organizador
            where vinculo.usuario.id = :usuarioId
            order by clube.nome, clube.id
            """)
    List<Clube> listarClubesDoMembro(UUID usuarioId);

    @Modifying
    @Query("delete from ClubeMembro vinculo where vinculo.clube.id = :clubeId")
    void excluirVinculosDoClube(UUID clubeId);
}
