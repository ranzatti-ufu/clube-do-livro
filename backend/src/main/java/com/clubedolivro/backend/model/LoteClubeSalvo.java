package com.clubedolivro.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "clube_lotes_salvos")
public class LoteClubeSalvo {

    @Id
    private UUID id;

    @Column(nullable = false)
    private UUID clubeId;

    @Column(nullable = false)
    private UUID usuarioId;

    protected LoteClubeSalvo() {
    }

    public LoteClubeSalvo(UUID id, UUID clubeId, UUID usuarioId) {
        this.id = id;
        this.clubeId = clubeId;
        this.usuarioId = usuarioId;
    }

    public boolean pertenceA(UUID clube, UUID usuario) {
        return clubeId.equals(clube) && usuarioId.equals(usuario);
    }
}
