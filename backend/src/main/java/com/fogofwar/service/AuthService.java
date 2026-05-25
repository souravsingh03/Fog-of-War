package com.fogofwar.service;

import com.fogofwar.dto.*;
import com.fogofwar.model.User;
import com.fogofwar.repository.UserRepository;
import com.fogofwar.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public AuthResponse login(AuthRequest req) {
        return userRepo.findByUsername(req.getUsername())
            .filter(u -> encoder.matches(req.getPassword(), u.getPasswordHash()))
            .map(u -> new AuthResponse(true, jwtService.generateToken(u.getUsername(), u.getRole().name()),
                u.getName(), u.getRole().name(), u.getId(), null))
            .orElse(new AuthResponse(false, null, null, null, null, "Invalid credentials."));
    }

    public AuthResponse register(AuthRequest req) {
        if (userRepo.existsByUsername(req.getUsername()))
            return new AuthResponse(false, null, null, null, null, "Username already taken.");

        User.Role role;
        try { role = User.Role.valueOf(req.getRole().toUpperCase()); }
        catch (Exception e) { return new AuthResponse(false, null, null, null, null, "Invalid role."); }

        User user = User.builder()
            .username(req.getUsername())
            .passwordHash(encoder.encode(req.getPassword()))
            .name(req.getName() != null ? req.getName() : req.getUsername())
            .role(role)
            .createdAt(LocalDateTime.now())
            .build();
        userRepo.save(user);

        return new AuthResponse(true, jwtService.generateToken(user.getUsername(), role.name()),
            user.getName(), role.name(), user.getId(), null);
    }
}
