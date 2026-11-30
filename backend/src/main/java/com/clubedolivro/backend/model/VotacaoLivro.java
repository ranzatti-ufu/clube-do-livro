package com.clubedolivro.backend.model;

import jakarta.persistence.Column;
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

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "clube_votacoes", uniqueConstraints = @UniqueConstraint(columnNames = {"clube_id", "mes"}))
public class VotacaoLivro {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clube_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Clube clube;

    @Column(nullable = false)
    private LocalDate mes;

    private Instant encerradaEm;

    private UUID vencedoraId;

    protected VotacaoLivro() {
    }

    public VotacaoLivro(Clube clube, LocalDate mes) {
        this.clube = clube;
        this.mes = mes;
    }

    public boolean isAberta() {
        return encerradaEm == null;
    }

    public void encerrar(UUID vencedoraId) {
        this.vencedoraId = vencedoraId;
        this.encerradaEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public LocalDate getMes() {
        return mes;
    }

    public UUID getVencedoraId() {
        return vencedoraId;
    }
}
