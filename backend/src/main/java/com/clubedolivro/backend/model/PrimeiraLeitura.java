package com.clubedolivro.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class PrimeiraLeitura {

    @Column(name = "primeira_leitura_isbn", length = 13)
    private String isbn;

    @Column(name = "primeira_leitura_titulo", length = 300)
    private String titulo;

    @Column(name = "primeira_leitura_autor", length = 300)
    private String autor;

    @Column(name = "primeira_leitura_editora", length = 200)
    private String editora;

    @Column(name = "primeira_leitura_capa_id")
    private Long capaId;

    @Column(name = "primeira_leitura_publicacao", length = 80)
    private String publicacao;

    @Column(name = "primeira_leitura_idioma", length = 80)
    private String idioma;

    @Column(name = "primeira_leitura_paginas")
    private Integer paginas;

    @Column(name = "primeira_leitura_sinopse", length = 4000)
    private String sinopse;

    protected PrimeiraLeitura() {
    }

    public PrimeiraLeitura(
            String isbn, String titulo, String autor, String editora, Long capaId,
            String publicacao, String idioma, Integer paginas, String sinopse
    ) {
        this.isbn = isbn;
        this.titulo = titulo;
        this.autor = autor;
        this.editora = editora;
        this.capaId = capaId;
        this.publicacao = publicacao;
        this.idioma = idioma;
        this.paginas = paginas;
        this.sinopse = sinopse;
    }

    public String getIsbn() { return isbn; }
    public String getTitulo() { return titulo; }
    public String getAutor() { return autor; }
    public String getEditora() { return editora; }
    public Long getCapaId() { return capaId; }
    public String getPublicacao() { return publicacao; }
    public String getIdioma() { return idioma; }
    public Integer getPaginas() { return paginas; }
    public String getSinopse() { return sinopse; }
}
