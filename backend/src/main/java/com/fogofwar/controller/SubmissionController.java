package com.fogofwar.controller;

import com.fogofwar.dto.SubmissionRequest;
import com.fogofwar.service.SubmissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/submissions")
@RequiredArgsConstructor
public class SubmissionController {
    private final SubmissionService submissionService;

    @PostMapping
    public ResponseEntity<Map<String, String>> submit(@RequestBody SubmissionRequest req, Principal principal) {
        String username = principal != null ? principal.getName() : null;
        String result = submissionService.submit(req, username);
        return ResponseEntity.ok(Map.of("status", result));
    }
}
