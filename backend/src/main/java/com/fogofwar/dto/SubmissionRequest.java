package com.fogofwar.dto;

import lombok.Data;
import java.util.List;

@Data
public class SubmissionRequest {
    private Long mapId;
    private String sessionId;
    private List<RatingEntry> ratings;

    @Data
    public static class RatingEntry {
        private Long nodeId;
        private String confidence; // GREEN, AMBER, FOG
    }
}
