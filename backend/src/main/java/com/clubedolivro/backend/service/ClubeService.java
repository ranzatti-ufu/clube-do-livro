package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.ClubeResponse;
import com.clubedolivro.backend.dto.CriarClubeRequest;
import com.clubedolivro.backend.model.Clube;
import com.clubedolivro.backend.model.Usuario;
import com.clubedolivro.backend.repository.ClubeRepository;
import com.clubedolivro.backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class ClubeService {

    private final ClubeRepository clubeRepository;
    private final UsuarioRepository usuarioRepository;

    public ClubeService(ClubeRepository clubeRepository, UsuarioRepository usuarioRepository) {
        this.clubeRepository = clubeRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public ClubeResponse criar(UUID usuarioId, CriarClubeRequest request) {
        Usuario organizador = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuário não encontrado"
                ));

        Clube clube = new Clube(request.nome().strip(), request.descricao().strip(), organizador);
        return ClubeResponse.from(clubeRepository.save(clube));
    }
}
