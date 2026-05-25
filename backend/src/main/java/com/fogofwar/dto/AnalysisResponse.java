package com.fogofwar.dto;

import lombok.Data;
import java.util.List;

@Data
public class AnalysisResponse {
    private Long mapId;
    private String mapTitle;
    private String subject;
    private String grade;
    private long totalSubmissions;
    private List<NodeAnalysis> nodeAnalyses;
    private List<AlertItem> alerts;
    private ClassSummary summary;

    @Data
    public static class NodeAnalysis {
        private Long nodeId;
        private String label;
        private String subLabel;
        private Long parentId;
        private int posX;
        private int posY;
        private int greenCount;
        private int amberCount;
        private int fogCount;
        private int greenPct;
        private int amberPct;
        private int fogPct;
        private String dominantColor;
        private String fillColor;
    }

    @Data
    public static class AlertItem {
        private String type;   // critical, shaky, ready
        private String badge;
        private String concept;
        private String stats;
        private String recommendation;
        private String action;
        private String meta;
    }

    @Data
    public static class ClassSummary {
        private int criticalGaps;
        private int shakyNodes;
        private int readyNodes;
        private int totalNodes;
        private int avgConfidencePct;
    }
}
