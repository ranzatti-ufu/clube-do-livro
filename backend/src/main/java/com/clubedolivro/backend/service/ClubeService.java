package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.AdicionarClubeMembroRequest;
import com.clubedolivro.backend.dto.ClubeMembroResponse;
import com.clubedolivro.backend.dto.ClubeRequest;
import com.clubedolivro.backend.dto.ClubeResponse;
import com.clubedolivro.backend.dto.ContaClubeResponse;
import com.clubedolivro.backend.dto.PrimeiraLeituraRequest;
import com.clubedolivro.backend.model.Clube;
import com.clubedolivro.backend.model.ClubeMembro;
import com.clubedolivro.backend.model.PrimeiraLeitura;
import com.clubedolivro.backend.model.Usuario;
import com.clubedolivro.backend.repository.ClubeMembroRepository;
import com.clubedolivro.backend.repository.ClubeRepository;
import com.clubedolivro.backend.repository.LoteClubeSalvoRepository;
import com.clubedolivro.backend.repository.SugestaoLivroRepository;
import com.clubedolivro.backend.repository.UsuarioRepository;
import com.clubedolivro.backend.repository.VotoLivroRepository;
import org.springframework.http.HttpStatus;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class ClubeService {

    private final ClubeRepository clubeRepository;
    private final ClubeMembroRepository clubeMembroRepository;
    private final UsuarioRepository usuarioRepository;
    private final SugestaoLivroRepository sugestoes;
    private final VotoLivroRepository votos;
    private final LoteClubeSalvoRepository lotes;

    public ClubeService(
            ClubeRepository clubeRepository,
            ClubeMembroRepository clubeMembroRepository,
            UsuarioRepository usuarioRepository,
            SugestaoLivroRepository sugestoes,
            VotoLivroRepository votos,
            LoteClubeSalvoRepository lotes
    ) {
        this.clubeRepository = clubeRepository;
        this.clubeMembroRepository = clubeMembroRepository;
        this.usuarioRepository = usuarioRepository;
        this.sugestoes = sugestoes;
        this.votos = votos;
        this.lotes = lotes;
    }

    @Transactional
    public ClubeResponse criar(UUID usuarioId, ClubeRequest request) {
        Usuario organizador = buscarUsuario(usuarioId);

        Clube clube = new Clube(request.nome().strip(), request.descricao().strip(), organizador);
        aplicarPrimeiraLeitura(clube, request.primeiraLeitura());
        return ClubeResponse.from(clubeRepository.save(clube));
    }

    @Transactional(readOnly = true)
    public ContaClubeResponse consultarConta(UUID usuarioId) {
        Usuario usuario = buscarUsuario(usuarioId);
        return new ContaClubeResponse(usuario.getId(), usuario.getNome(), usuario.getEmail());
    }

    private Usuario buscarUsuario(UUID usuarioId) {
        return usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Usuário não encontrado"
                ));
    }

    @Transactional(readOnly = true)
    public ClubeResponse consultar(UUID id) {
        return ClubeResponse.from(buscarClube(id));
    }

    @Transactional(readOnly = true)
    public List<ClubeResponse> listarDoOrganizador(UUID organizadorId) {
        return clubeRepository.findAllByOrganizador_IdOrderByNomeAscIdAsc(organizadorId).stream()
                .map(ClubeResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ClubeResponse> listarParticipacoes(UUID usuarioId) {
        return clubeMembroRepository.listarClubesDoMembro(usuarioId).stream()
                .map(clube -> ClubeResponse.from(clube, clube.getOrganizador().getNome()))
                .toList();
    }

    @Transactional
    public void excluir(UUID id, UUID usuarioId, String nomeConfirmado) {
        Clube clube = buscarClubeParaAlterarMembros(id, usuarioId);
        if (!clube.getNome().equals(nomeConfirmado)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Digite o nome atual do clube para confirmar a exclusão");
        }
        // Os votos referenciam tanto a rodada quanto a sugestão. Remova-os antes das opções.
        votos.excluirVotosDoClube(id);
        sugestoes.excluirSugestoesDoClube(id);
        clubeMembroRepository.excluirVinculosDoClube(id);
        lotes.excluirLotesDoClube(id);
        clubeRepository.delete(clube);
    }

    @Transactional
    public ClubeResponse atualizar(UUID id, UUID usuarioId, ClubeRequest request) {
        Clube clube = buscarClubeParaAlterarMembros(id, usuarioId);

        clube.setNome(request.nome().strip());
        clube.setDescricao(request.descricao().strip());
        aplicarPrimeiraLeitura(clube, request.primeiraLeitura());
        return ClubeResponse.from(clube);
    }

    private void aplicarPrimeiraLeitura(Clube clube, PrimeiraLeituraRequest leitura) {
        if (leitura == null) {
            return;
        }
        String isbn = textoOpcional(leitura.isbn());
        clube.setPrimeiraLeitura(new PrimeiraLeitura(
                isbn == null ? null : CatalogoLivrosService.normalizarIsbn(isbn),
                leitura.titulo().strip(),
                textoOpcional(leitura.autor()),
                textoOpcional(leitura.editora()),
                leitura.capaId(),
                textoOpcional(leitura.publicacao()),
                textoOpcional(leitura.idioma()),
                leitura.paginas(),
                textoOpcional(leitura.sinopse())
        ));
    }

    private static String textoOpcional(String texto) {
        return texto == null || texto.isBlank() ? null : texto.strip();
    }

    @Transactional(readOnly = true)
    public List<ClubeMembroResponse> listarMembros(UUID clubeId, UUID solicitanteId) {
        validarOrganizador(buscarClube(clubeId), solicitanteId);
        return clubeMembroRepository.findAllByClube_IdOrderByUsuario_NomeAsc(clubeId).stream()
                .map(ClubeMembroResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> sugerirEmailsDeMembros(UUID clubeId, UUID solicitanteId, String email) {
        validarOrganizador(buscarClube(clubeId), solicitanteId);
        String trecho = email.strip();
        if (trecho.length() < 3 || trecho.length() > 255) {
            return List.of();
        }
        return usuarioRepository.sugerirEmails(clubeId, solicitanteId, trecho, PageRequest.ofSize(8));
    }

    @Transactional
    public ClubeMembroResponse adicionarMembro(
            UUID clubeId, UUID solicitanteId, AdicionarClubeMembroRequest request
    ) {
        Clube clube = buscarClubeParaAlterarMembros(clubeId, solicitanteId);
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(request.email().strip())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Nenhum usuário cadastrado com esse e-mail"
                ));

        if (usuario.getId().equals(clube.getOrganizador().getId())
                || clubeMembroRepository.existsByClube_IdAndUsuario_Id(clubeId, usuario.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Esse usuário já participa do clube"
            );
        }

        return ClubeMembroResponse.from(clubeMembroRepository.save(new ClubeMembro(clube, usuario)));
    }

    @Transactional
    public void removerMembro(UUID clubeId, UUID solicitanteId, UUID membroUsuarioId) {
        buscarClubeParaAlterarMembros(clubeId, solicitanteId);
        ClubeMembro membro = clubeMembroRepository.findByClube_IdAndUsuario_Id(clubeId, membroUsuarioId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Membro não encontrado neste clube"
                ));
        clubeMembroRepository.delete(membro);
    }

    Clube buscarClubeParaAlterarMembros(UUID clubeId, UUID solicitanteId) {
        Clube clube = clubeRepository.findByIdForUpdate(clubeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Clube não encontrado"
                ));
        validarOrganizador(clube, solicitanteId);
        return clube;
    }

    Clube buscarClubeDoParticipante(UUID id, UUID usuarioId, boolean paraAlteracao) {
        Clube clube = paraAlteracao
                ? clubeRepository.findByIdForUpdate(id).orElseThrow(() -> clubeNaoEncontrado())
                : buscarClube(id);
        if (!clube.getOrganizador().getId().equals(usuarioId)
                && !clubeMembroRepository.existsByClube_IdAndUsuario_Id(id, usuarioId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Operação reservada aos participantes do clube");
        }
        return clube;
    }

    private void validarOrganizador(Clube clube, UUID solicitanteId) {
        if (!clube.getOrganizador().getId().equals(solicitanteId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Operação reservada ao organizador do clube"
            );
        }
    }

    private Clube buscarClube(UUID id) {
        return clubeRepository.findById(id).orElseThrow(ClubeService::clubeNaoEncontrado);
    }

    private static ResponseStatusException clubeNaoEncontrado() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, "Clube não encontrado");
    }
}
