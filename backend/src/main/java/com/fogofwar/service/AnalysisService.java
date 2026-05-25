package com.fogofwar.service;

import com.fogofwar.dto.AnalysisResponse;
import com.fogofwar.model.*;
import com.fogofwar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AnalysisService {
    private final KnowledgeMapRepository mapRepo;
    private final MapNodeRepository nodeRepo;
    private final StudentSubmissionRepository submissionRepo;
    private final NodeRatingRepository ratingRepo;

    public AnalysisResponse analyze(Long mapId) {
        KnowledgeMap map = mapRepo.findById(mapId).orElseThrow();
        List<MapNode> nodes = nodeRepo.findByMapOrderByDisplayOrder(map);
        List<NodeRating> allRatings = ratingRepo.findAllByMapId(mapId);
        long total = submissionRepo.countByMap(map);

        Map<Long, List<NodeRating>> byNode = allRatings.stream()
            .collect(Collectors.groupingBy(NodeRating::getNodeId));

        List<AnalysisResponse.NodeAnalysis> nodeAnalyses = nodes.stream()
            .map(node -> buildNodeAnalysis(node, byNode.getOrDefault(node.getId(), List.of()), (int) total))
            .collect(Collectors.toList());

        AnalysisResponse resp = new AnalysisResponse();
        resp.setMapId(mapId);
        resp.setMapTitle(map.getTitle());
        resp.setSubject(map.getSubject());
        resp.setGrade(map.getGrade());
        resp.setTotalSubmissions(total);
        resp.setNodeAnalyses(nodeAnalyses);
        resp.setAlerts(buildAlerts(nodeAnalyses));
        resp.setSummary(buildSummary(nodeAnalyses));
        return resp;
    }

    private AnalysisResponse.NodeAnalysis buildNodeAnalysis(MapNode node, List<NodeRating> ratings, int total) {
        int green = (int) ratings.stream().filter(r -> r.getConfidence() == NodeRating.ConfidenceLevel.GREEN).count();
        int amber = (int) ratings.stream().filter(r -> r.getConfidence() == NodeRating.ConfidenceLevel.AMBER).count();
        int fog   = (int) ratings.stream().filter(r -> r.getConfidence() == NodeRating.ConfidenceLevel.FOG).count();
        int denom = total > 0 ? total : 1;
        int gp = (green * 100) / denom, ap = (amber * 100) / denom, fp = (fog * 100) / denom;

        String dom, fill;
        if      (gp >= 80) { dom = "green"; fill = "#10b981"; }
        else if (gp >= 50) { dom = "green"; fill = "#34d399"; }
        else if (ap >= 30) { dom = "amber"; fill = "#f59e0b"; }
        else               { dom = "fog";   fill = "#94a3b8"; }

        AnalysisResponse.NodeAnalysis a = new AnalysisResponse.NodeAnalysis();
        a.setNodeId(node.getId()); a.setLabel(node.getLabel()); a.setSubLabel(node.getSubLabel());
        a.setParentId(node.getParentId()); a.setPosX((int) node.getPosX()); a.setPosY((int) node.getPosY());
        a.setGreenCount(green); a.setAmberCount(amber); a.setFogCount(fog);
        a.setGreenPct(gp); a.setAmberPct(ap); a.setFogPct(fp);
        a.setDominantColor(dom); a.setFillColor(fill);
        return a;
    }

    private List<AnalysisResponse.AlertItem> buildAlerts(List<AnalysisResponse.NodeAnalysis> nodes) {
        List<AnalysisResponse.AlertItem> alerts = new ArrayList<>();
        for (AnalysisResponse.NodeAnalysis n : nodes) {
            String name = n.getLabel() + (n.getSubLabel() != null && !n.getSubLabel().isEmpty()
                ? " " + n.getSubLabel() : "");
            AnalysisResponse.AlertItem a = new AnalysisResponse.AlertItem();
            a.setConcept(name);
            if (n.getFogPct() >= 40) {
                a.setType("critical"); a.setBadge("CRITICAL GAP");
                a.setStats("Fog: " + n.getFogPct() + "% of class");
                a.setRecommendation("Re-teach from first principles. Do not move on.");
                a.setAction("Run a 10-minute re-explanation then re-map.");
                a.setMeta(n.getFogCount() + " in fog · " + n.getAmberCount() + " getting there · " + n.getGreenCount() + " confident");
                alerts.add(a);
            } else if (n.getFogPct() >= 20 && n.getGreenPct() >= 35) {
                a.setType("shaky"); a.setBadge("SPLIT CLASS");
                a.setStats("Split: " + n.getGreenPct() + "% confident, " + n.getFogPct() + "% foggy");
                a.setRecommendation("Peer-explain. Confident students can reach foggy ones better than re-teaching.");
                a.setAction("Pair confident with foggy students. Give them 5 minutes and one question.");
                alerts.add(a);
            } else if (n.getGreenPct() >= 70) {
                a.setType("ready"); a.setBadge("STRONG — MOVE ON");
                a.setStats("Confident: " + n.getGreenPct() + "% of class");
                a.setRecommendation("This concept is solid. Don't re-teach — advance.");
                a.setAction("Use this as foundation for the next lesson.");
                alerts.add(a);
            }
        }
        return alerts;
    }

    private AnalysisResponse.ClassSummary buildSummary(List<AnalysisResponse.NodeAnalysis> nodes) {
        AnalysisResponse.ClassSummary s = new AnalysisResponse.ClassSummary();
        s.setTotalNodes(nodes.size());
        s.setCriticalGaps((int) nodes.stream().filter(n -> n.getFogPct() >= 40).count());
        s.setShakyNodes((int) nodes.stream().filter(n -> n.getFogPct() >= 20 && n.getFogPct() < 40).count());
        s.setReadyNodes((int) nodes.stream().filter(n -> n.getGreenPct() >= 70).count());
        s.setAvgConfidencePct(nodes.stream().mapToInt(AnalysisResponse.NodeAnalysis::getGreenPct).sum()
            / Math.max(1, nodes.size()));
        return s;
    }
}
