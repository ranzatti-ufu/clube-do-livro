package com.clubedolivro.backend.dto;

import java.util.UUID;

public record ContaClubeResponse(UUID id, String nome, String email) {
}
