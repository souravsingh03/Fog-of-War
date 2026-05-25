package com.fogofwar.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class MapRequest {
    @NotBlank private String title;
    private String subject;
    private String grade;
    private String description;
    private boolean active = true;
    private List<NodeRequest> nodes;

    @Data
    public static class NodeRequest {
        private String label;
        private String subLabel;
        private Long parentId;
        private int posX;
        private int posY;
        private int displayOrder;
    }
}
