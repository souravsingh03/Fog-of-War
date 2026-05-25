package com.fogofwar.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data @AllArgsConstructor
public class AuthResponse {
    private boolean success;
    private String token;
    private String name;
    private String role;
    private Long userId;
    private String error;
}
