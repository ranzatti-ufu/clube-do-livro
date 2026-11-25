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

import java.util.UUID;

@Entity
@Table(
        name = "clube_membros",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_clube_membros_clube_usuario",
                columnNames = {"clube_id", "usuario_id"}
        )
)
public class ClubeMembro {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "clube_id", nullable = false, updatable = false)
    private Clube clube;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, updatable = false)
    private Usuario usuario;

    protected ClubeMembro() {
    }

    public ClubeMembro(Clube clube, Usuario usuario) {
        this.clube = clube;
        this.usuario = usuario;
    }

    public UUID getId() {
        return id;
    }

    public Clube getClube() {
        return clube;
    }

    public Usuario getUsuario() {
        return usuario;
    }
}
