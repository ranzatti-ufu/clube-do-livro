package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.CadastroUsuarioRequest;
import com.clubedolivro.backend.dto.UsuarioResponse;
import com.clubedolivro.backend.model.Usuario;
import com.clubedolivro.backend.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.clubedolivro.backend.dto.PerfilUsuarioResponse;
import java.util.UUID;
import com.clubedolivro.backend.dto.AtualizarPerfilRequest;
import com.clubedolivro.backend.dto.AtualizarFotoPerfilRequest;

import java.util.Locale;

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
    public PerfilUsuarioResponse consultarPerfil(UUID id) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"
                ));

        return PerfilUsuarioResponse.from(usuario);
    }

    @Transactional
    public PerfilUsuarioResponse atualizarPerfil(
            UUID id,
            AtualizarPerfilRequest request
    ) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"
                ));

        usuario.setNome(request.nome().trim());
        Usuario usuarioAtualizado = usuarioRepository.save(usuario);

        return PerfilUsuarioResponse.from(usuarioAtualizado);
    }

    @Transactional
    public PerfilUsuarioResponse atualizarFotoPerfil(
            UUID id,
            AtualizarFotoPerfilRequest request
    ) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuário não encontrado"
                ));

        usuario.setFotoPerfilUrl(request.fotoPerfilUrl().trim());
        Usuario usuarioAtualizado = usuarioRepository.save(usuario);

        return PerfilUsuarioResponse.from(usuarioAtualizado);
    }
}