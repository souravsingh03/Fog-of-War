package com.fogofwar.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "node_ratings")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class NodeRating {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_id", nullable = false)
    private StudentSubmission submission;

    @Column(name = "node_id", nullable = false)
    private Long nodeId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ConfidenceLevel confidence;

    public enum ConfidenceLevel { GREEN, AMBER, FOG }
}
