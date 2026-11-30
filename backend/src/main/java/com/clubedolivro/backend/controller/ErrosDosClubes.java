package com.clubedolivro.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestControllerAdvice(assignableTypes = {ClubeController.class, AtividadesClubeController.class, UsuarioController.class})
public class ErrosDosClubes {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> responder(ResponseStatusException erro) {
        String mensagem = erro.getReason() == null ? "Não foi possível concluir a operação" : erro.getReason();
        return ResponseEntity.status(erro.getStatusCode()).body(Map.of("message", mensagem));
    }
}
