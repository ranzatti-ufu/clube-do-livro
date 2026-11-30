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
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "clube_encontros")
public class EncontroClube {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clube_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Clube clube;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(nullable = false)
    private OffsetDateTime dataHora;

    @Column(nullable = false, length = 255)
    private String local;

    @Column(length = 1000)
    private String descricao;

    protected EncontroClube() {
    }

    public EncontroClube(Clube clube, String titulo, OffsetDateTime dataHora, String local, String descricao) {
        this.clube = clube;
        atualizar(titulo, dataHora, local, descricao);
    }

    public void atualizar(String titulo, OffsetDateTime dataHora, String local, String descricao) {
        this.titulo = titulo;
        this.dataHora = dataHora;
        this.local = local;
        this.descricao = descricao;
    }

    public UUID getId() {
        return id;
    }

    public String getTitulo() {
        return titulo;
    }

    public OffsetDateTime getDataHora() {
        return dataHora;
    }

    public String getLocal() {
        return local;
    }

    public String getDescricao() {
        return descricao;
    }
}
