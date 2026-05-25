package com.fogofwar.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class MapResponse {
    private Long id;
    private String title;
    private String subject;
    private String grade;
    private String description;
    private boolean active;
    private String teacherName;
    private LocalDateTime createdAt;
    private List<NodeResponse> nodes;
    private long submissionCount;

    @Data
    public static class NodeResponse {
        private Long id;
        private String label;
        private String subLabel;
        private Long parentId;
        private int posX;
        private int posY;
        private int displayOrder;
    }
}
