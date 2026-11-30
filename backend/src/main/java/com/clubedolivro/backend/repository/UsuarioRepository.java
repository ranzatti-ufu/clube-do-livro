package com.clubedolivro.backend.repository;

import com.clubedolivro.backend.model.Usuario;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UsuarioRepository extends JpaRepository<Usuario, UUID> {

    Optional<Usuario> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    @Query("""
            select usuario.email from Usuario usuario
            where usuario.id <> :organizadorId
              and locate(lower(:trecho), lower(usuario.email)) > 0
              and not exists (
                select 1 from ClubeMembro membro
                where membro.clube.id = :clubeId and membro.usuario.id = usuario.id
              )
            order by lower(usuario.email), usuario.id
            """)
    List<String> sugerirEmails(UUID clubeId, UUID organizadorId, String trecho, Pageable limite);
}
