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

import java.util.UUID;

@Entity
@Table(name = "clube_sugestoes")
public class SugestaoLivro {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clube_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Clube clube;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "sugerido_por_id", nullable = false)
    private Usuario sugeridoPor;

    @Column(nullable = false, length = 300)
    private String titulo;

    @Column(length = 300)
    private String autor;

    @Column(length = 13)
    private String isbn;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "votacao_id")
    private VotacaoLivro votacao;

    protected SugestaoLivro() {
    }

    public SugestaoLivro(Clube clube, Usuario sugeridoPor, String titulo, String autor, String isbn) {
        this.clube = clube;
        this.sugeridoPor = sugeridoPor;
        this.titulo = titulo;
        this.autor = autor;
        this.isbn = isbn;
    }

    public void vincularVotacao(VotacaoLivro votacao) {
        this.votacao = votacao;
    }

    public boolean entrouEmVotacao() {
        return votacao != null;
    }

    public UUID getId() {
        return id;
    }

    public Usuario getSugeridoPor() {
        return sugeridoPor;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getAutor() {
        return autor;
    }

    public String getIsbn() {
        return isbn;
    }
}
