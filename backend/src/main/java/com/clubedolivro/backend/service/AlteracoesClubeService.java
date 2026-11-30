package com.clubedolivro.backend.service;

import com.clubedolivro.backend.dto.AlteracoesClubeRequest;
import com.clubedolivro.backend.dto.AlteracoesClubeRequest.*;
import com.clubedolivro.backend.model.LoteClubeSalvo;
import com.clubedolivro.backend.repository.LoteClubeSalvoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.UUID;

@Service
public class AlteracoesClubeService {

    private final ClubeService clubes;
    private final AtividadesClubeService atividades;
    private final LoteClubeSalvoRepository lotes;

    public AlteracoesClubeService(
            ClubeService clubes, AtividadesClubeService atividades, LoteClubeSalvoRepository lotes
    ) {
        this.clubes = clubes;
        this.atividades = atividades;
        this.lotes = lotes;
    }

    @Transactional
    public void salvar(UUID id, UUID solicitante, AlteracoesClubeRequest request) {
        if (request.confirmarExclusao() != null) {
            excluir(id, solicitante, request);
            return;
        }

        if (loteJaSalvo(id, solicitante, request.loteId())) return;
        clubes.buscarClubeDoParticipante(id, solicitante, true);
        if (loteJaSalvo(id, solicitante, request.loteId())) return;

        if (request.clube() != null) clubes.atualizar(id, solicitante, request.clube());
        for (Operacao operacao : request.operacoes()) {
            switch (operacao) {
                case AdicionarMembro entrada -> clubes.adicionarMembro(id, solicitante, entrada.dados());
                case RemoverMembro entrada -> clubes.removerMembro(id, solicitante, entrada.itemId());
                case SugerirLivro entrada -> atividades.sugerir(id, solicitante, entrada.dados());
                case RemoverSugestao entrada -> atividades.removerSugestao(id, solicitante, entrada.itemId());
                case AbrirRodada entrada -> atividades.abrirVotacao(id, solicitante, entrada.dados().mes());
                case Votar entrada -> atividades.votar(id, solicitante, entrada.itemId(), entrada.dados().sugestaoId());
                case EncerrarRodada entrada -> atividades.encerrarVotacao(id, solicitante, entrada.itemId(), entrada.dados().vencedoraId());
                case NovoEncontro entrada -> atividades.criarEncontro(id, solicitante, entrada.dados());
                case EditarEncontro entrada -> atividades.editarEncontro(id, solicitante, entrada.itemId(), entrada.dados());
                case RemoverEncontro entrada -> atividades.removerEncontro(id, solicitante, entrada.itemId());
                case PublicarMensagem entrada -> atividades.publicarMensagem(id, solicitante, entrada.dados());
                case RegistrarLeitura entrada -> atividades.concluirLeitura(id, solicitante, entrada.dados());
                case AvaliarLeitura entrada -> atividades.avaliar(id, solicitante, entrada.itemId(), entrada.dados());
            }
        }
        lotes.save(new LoteClubeSalvo(request.loteId(), id, solicitante));
    }

    private void excluir(UUID id, UUID solicitante, AlteracoesClubeRequest request) {
        if (request.clube() != null || !request.operacoes().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Envie a exclusão separadamente");
        }
        try {
            clubes.buscarClubeDoParticipante(id, solicitante, true);
        } catch (ResponseStatusException erro) {
            if (erro.getStatusCode() == HttpStatus.NOT_FOUND) return;
            throw erro;
        }
        clubes.excluir(id, solicitante, request.confirmarExclusao());
    }

    private boolean loteJaSalvo(UUID clube, UUID solicitante, UUID loteId) {
        var anterior = lotes.findById(loteId);
        if (anterior.isEmpty()) return false;
        if (!anterior.get().pertenceA(clube, solicitante)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Identificador de salvamento já utilizado");
        }
        return true;
    }
}
