package com.fogofwar.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "map_nodes")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class MapNode {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "map_id", nullable = false)
    private KnowledgeMap map;

    @Column(nullable = false)
    private String label;

    private String subLabel;

    @Column(name = "parent_node_id")
    private Long parentId;

    private double posX;
    private double posY;
    private int displayOrder;
}
