package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.VotoLivro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface VotoLivroRepository extends JpaRepository<VotoLivro, UUID> {

    List<VotoLivro> findAllByVotacao_Id(UUID votacaoId);
    boolean existsByVotacao_IdAndLeitor_Id(UUID votacaoId, UUID leitorId);

    @Modifying
    @Query("""
            delete from VotoLivro voto where voto.votacao.id in (
                select rodada.id from VotacaoLivro rodada where rodada.clube.id = :clubeId
            )
            """)
    void excluirVotosDoClube(UUID clubeId);
}
