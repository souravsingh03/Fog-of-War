package com.fogofwar.controller;

import com.fogofwar.dto.*;
import com.fogofwar.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest req) {
        AuthResponse r = authService.login(req);
        return r.isSuccess() ? ResponseEntity.ok(r) : ResponseEntity.status(401).body(r);
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody AuthRequest req) {
        AuthResponse r = authService.register(req);
        return r.isSuccess() ? ResponseEntity.status(201).body(r) : ResponseEntity.badRequest().body(r);
    }
}
