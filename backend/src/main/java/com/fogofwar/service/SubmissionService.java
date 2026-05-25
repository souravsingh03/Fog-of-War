package com.fogofwar.service;

import com.fogofwar.dto.SubmissionRequest;
import com.fogofwar.model.*;
import com.fogofwar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubmissionService {
    private final StudentSubmissionRepository submissionRepo;
    private final KnowledgeMapRepository mapRepo;
    private final UserRepository userRepo;

    @Transactional
    public String submit(SubmissionRequest req, String username) {
        KnowledgeMap map = mapRepo.findById(req.getMapId())
            .orElseThrow(() -> new RuntimeException("Map not found: " + req.getMapId()));

        if (req.getSessionId() != null && submissionRepo.existsByMapAndSessionId(map, req.getSessionId()))
            return "already_submitted";

        StudentSubmission sub = StudentSubmission.builder()
            .map(map)
            .sessionId(req.getSessionId())
            .submittedAt(LocalDateTime.now())
            .build();

        if (username != null) {
            userRepo.findByUsername(username).ifPresent(sub::setStudent);
        }

        List<NodeRating> ratings = req.getRatings().stream().map(r -> NodeRating.builder()
            .submission(sub)
            .nodeId(r.getNodeId())
            .confidence(NodeRating.ConfidenceLevel.valueOf(r.getConfidence().toUpperCase()))
            .build()
        ).collect(Collectors.toList());

        sub.setRatings(ratings);
        submissionRepo.save(sub);
        return "ok";
    }
}
