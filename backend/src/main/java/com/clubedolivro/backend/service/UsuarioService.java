package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.AtualizarFotoPerfilRequest;
import com.clubedolivro.backend.dto.AtualizarPerfilRequest;
import com.clubedolivro.backend.dto.CadastroUsuarioRequest;
import com.clubedolivro.backend.dto.PerfilUsuarioResponse;
import com.clubedolivro.backend.dto.UsuarioResponse;
import com.clubedolivro.backend.model.Usuario;
import com.clubedolivro.backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import java.util.UUID;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UsuarioResponse cadastrar(CadastroUsuarioRequest request) {
        String nome = request.nome().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "E-mail já cadastrado"
            );
        }

        String senhaHash = passwordEncoder.encode(request.senha());

        Usuario usuario = new Usuario(nome, email, senhaHash);
        Usuario usuarioSalvo = usuarioRepository.save(usuario);

        return UsuarioResponse.from(usuarioSalvo);
    }

    @Transactional(readOnly = true)
    public PerfilUsuarioResponse consultarPerfil(UUID id, UUID usuarioSolicitanteId) {
        validarAcessoAoProprioPerfil(id, usuarioSolicitanteId);
        Usuario usuario = buscarUsuario(id);
        return PerfilUsuarioResponse.from(usuario);
    }

    @Transactional
    public PerfilUsuarioResponse atualizarPerfil(
            UUID id,
            UUID usuarioSolicitanteId,
            AtualizarPerfilRequest request
    ) {
        validarAcessoAoProprioPerfil(id, usuarioSolicitanteId);

        Usuario usuario = buscarUsuario(id);
        usuario.setNome(request.nome().trim());
        if (request.fotoPerfilUrl() != null) {
            usuario.setFotoPerfilUrl(request.fotoPerfilUrl().isEmpty() ? null : request.fotoPerfilUrl());
        }
        Usuario usuarioAtualizado = usuarioRepository.save(usuario);

        return PerfilUsuarioResponse.from(usuarioAtualizado);
    }

    @Transactional
    public PerfilUsuarioResponse atualizarFotoPerfil(
            UUID id,
            UUID usuarioSolicitanteId,
            AtualizarFotoPerfilRequest request
    ) {
        validarAcessoAoProprioPerfil(id, usuarioSolicitanteId);

        Usuario usuario = buscarUsuario(id);
        usuario.setFotoPerfilUrl(request.fotoPerfilUrl().trim());
        Usuario usuarioAtualizado = usuarioRepository.save(usuario);

        return PerfilUsuarioResponse.from(usuarioAtualizado);
    }

    private Usuario buscarUsuario(UUID id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"
                ));
    }

    private void validarAcessoAoProprioPerfil(
            UUID id,
            UUID usuarioSolicitanteId
    ) {
        if (!id.equals(usuarioSolicitanteId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Você só pode acessar o próprio perfil"
            );
        }
    }
}
