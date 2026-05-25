package com.fogofwar.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AuthRequest {
    @NotBlank private String username;
    @NotBlank private String password;
    private String name;
    private String role; // TEACHER or STUDENT
}
