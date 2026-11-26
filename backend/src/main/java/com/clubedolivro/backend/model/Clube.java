package com.clubedolivro.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "clubes")
public class Clube {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(nullable = false, length = 1000)
    private String descricao;

    @Embedded
    private PrimeiraLeitura primeiraLeitura;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organizador_id", nullable = false, updatable = false)
    private Usuario organizador;

    protected Clube() {
    }

    public Clube(String nome, String descricao, Usuario organizador) {
        this.nome = nome;
        this.descricao = descricao;
        this.organizador = organizador;
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public Usuario getOrganizador() {
        return organizador;
    }

    public PrimeiraLeitura getPrimeiraLeitura() {
        return primeiraLeitura;
    }

    public void setPrimeiraLeitura(PrimeiraLeitura primeiraLeitura) {
        this.primeiraLeitura = primeiraLeitura;
    }
}
