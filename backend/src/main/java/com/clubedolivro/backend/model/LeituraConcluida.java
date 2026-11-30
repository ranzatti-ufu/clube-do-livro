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

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "clube_leituras_concluidas", uniqueConstraints = @UniqueConstraint(columnNames = {"clube_id", "chave_origem"}))
public class LeituraConcluida {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clube_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Clube clube;

    @Column(nullable = false, length = 80)
    private String chaveOrigem;

    @Column(nullable = false, length = 300)
    private String titulo;

    @Column(length = 300)
    private String autor;

    @Column(nullable = false)
    private LocalDate concluidaEm;

    protected LeituraConcluida() {
    }

    public LeituraConcluida(Clube clube, String chaveOrigem, String titulo, String autor, LocalDate concluidaEm) {
        this.clube = clube;
        this.chaveOrigem = chaveOrigem;
        this.titulo = titulo;
        this.autor = autor;
        this.concluidaEm = concluidaEm;
    }

    public UUID getId() {
        return id;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getAutor() {
        return autor;
    }

    public LocalDate getConcluidaEm() {
        return concluidaEm;
    }
}
