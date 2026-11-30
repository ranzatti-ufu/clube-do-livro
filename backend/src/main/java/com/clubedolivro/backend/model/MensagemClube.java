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

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "clube_mensagens")
public class MensagemClube {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clube_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Clube clube;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "autor_id", nullable = false)
    private Usuario autor;

    @Column(nullable = false, length = 2000)
    private String texto;

    private Integer capitulo;

    @Column(nullable = false)
    private boolean spoiler;

    @Column(nullable = false)
    private Instant criadaEm;

    protected MensagemClube() {
    }

    public MensagemClube(Clube clube, Usuario autor, String texto, Integer capitulo, boolean spoiler) {
        this.clube = clube;
        this.autor = autor;
        this.texto = texto;
        this.capitulo = capitulo;
        this.spoiler = spoiler;
        this.criadaEm = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public Usuario getAutor() {
        return autor;
    }

    public String getTexto() {
        return texto;
    }

    public Integer getCapitulo() {
        return capitulo;
    }

    public boolean isSpoiler() {
        return spoiler;
    }

    public Instant getCriadaEm() {
        return criadaEm;
    }
}
