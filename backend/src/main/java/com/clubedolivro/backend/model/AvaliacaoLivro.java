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

import java.util.UUID;

@Entity
@Table(name = "clube_avaliacoes", uniqueConstraints = @UniqueConstraint(columnNames = {"leitura_id", "leitor_id"}))
public class AvaliacaoLivro {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "leitura_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private LeituraConcluida leitura;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "leitor_id", nullable = false)
    private Usuario leitor;

    @Column(nullable = false)
    private int nota;

    @Column(length = 2000)
    private String resenha;

    protected AvaliacaoLivro() {
    }

    public AvaliacaoLivro(LeituraConcluida leitura, Usuario leitor, int nota, String resenha) {
        this.leitura = leitura;
        this.leitor = leitor;
        atualizar(nota, resenha);
    }

    public void atualizar(int nota, String resenha) {
        this.nota = nota;
        this.resenha = resenha;
    }

    public UUID getId() {
        return id;
    }

    public LeituraConcluida getLeitura() {
        return leitura;
    }

    public Usuario getLeitor() {
        return leitor;
    }

    public int getNota() {
        return nota;
    }

    public String getResenha() {
        return resenha;
    }
}
