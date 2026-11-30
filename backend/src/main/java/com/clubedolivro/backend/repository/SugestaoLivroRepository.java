package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.SugestaoLivro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SugestaoLivroRepository extends JpaRepository<SugestaoLivro, UUID> {

    List<SugestaoLivro> findAllByClube_IdOrderByTituloAscIdAsc(UUID clubeId);
    List<SugestaoLivro> findAllByClube_IdAndVotacaoIsNull(UUID clubeId);
    List<SugestaoLivro> findAllByVotacao_IdOrderByTituloAscIdAsc(UUID votacaoId);
    Optional<SugestaoLivro> findByIdAndVotacao_Id(UUID id, UUID votacaoId);
    Optional<SugestaoLivro> findByIdAndClube_Id(UUID id, UUID clubeId);
    boolean existsByClube_IdAndVotacaoIsNullAndTituloIgnoreCaseAndAutorIgnoreCase(
            UUID clubeId, String titulo, String autor
    );

    @Modifying
    @Query("delete from SugestaoLivro sugestao where sugestao.clube.id = :clubeId")
    void excluirSugestoesDoClube(UUID clubeId);
}
