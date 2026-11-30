package com.clubedolivro.backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.util.UUID;

@Entity
@Table(name = "clube_votos", uniqueConstraints = @UniqueConstraint(columnNames = {"votacao_id", "leitor_id"}))
public class VotoLivro {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "votacao_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private VotacaoLivro votacao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sugestao_id", nullable = false)
    private SugestaoLivro sugestao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "leitor_id", nullable = false)
    private Usuario leitor;

    protected VotoLivro() {
    }

    public VotoLivro(VotacaoLivro votacao, SugestaoLivro sugestao, Usuario leitor) {
        this.votacao = votacao;
        this.sugestao = sugestao;
        this.leitor = leitor;
    }

    public SugestaoLivro getSugestao() {
        return sugestao;
    }

    public Usuario getLeitor() {
        return leitor;
    }
}
