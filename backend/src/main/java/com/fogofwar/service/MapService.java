package com.fogofwar.service;

import com.fogofwar.dto.*;
import com.fogofwar.model.*;
import com.fogofwar.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MapService {
    private final KnowledgeMapRepository mapRepo;
    private final MapNodeRepository nodeRepo;
    private final UserRepository userRepo;
    private final StudentSubmissionRepository submissionRepo;

    @Transactional
    public MapResponse createMap(MapRequest req, String teacherUsername) {
        User teacher = userRepo.findByUsername(teacherUsername)
            .orElseThrow(() -> new RuntimeException("Teacher not found"));

        KnowledgeMap map = KnowledgeMap.builder()
            .title(req.getTitle())
            .subject(req.getSubject())
            .grade(req.getGrade())
            .description(req.getDescription())
            .teacher(teacher)
            .active(req.isActive())
            .createdAt(LocalDateTime.now())
            .build();
        mapRepo.save(map);

        if (req.getNodes() != null && !req.getNodes().isEmpty()) {
            // Pass 1: save all without parents to get real DB IDs
            List<MapNode> saved = new ArrayList<>();
            for (MapRequest.NodeRequest nr : req.getNodes()) {
                MapNode node = MapNode.builder()
                    .map(map)
                    .label(nr.getLabel())
                    .subLabel(nr.getSubLabel() != null ? nr.getSubLabel() : "")
                    .parentId(null)
                    .posX(nr.getPosX())
                    .posY(nr.getPosY())
                    .displayOrder(nr.getDisplayOrder())
                    .build();
                saved.add(nodeRepo.save(node));
            }
            // Pass 2: resolve parent from negative index hint -(index+1)
            List<MapRequest.NodeRequest> nodeReqs = req.getNodes();
            for (int i = 0; i < nodeReqs.size(); i++) {
                Long hint = nodeReqs.get(i).getParentId();
                if (hint != null && hint < 0) {
                    int parentIdx = (int) (-hint - 1);
                    if (parentIdx >= 0 && parentIdx < saved.size()) {
                        saved.get(i).setParentId(saved.get(parentIdx).getId());
                        nodeRepo.save(saved.get(i));
                    }
                }
            }
        }

        return toResponse(mapRepo.findById(map.getId()).orElseThrow());
    }

    public List<MapResponse> getTeacherMaps(String username) {
        User teacher = userRepo.findByUsername(username).orElseThrow();
        return mapRepo.findByTeacher(teacher).stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<MapResponse> getActiveMaps() {
        return mapRepo.findByActiveTrue().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public MapResponse getMap(Long id) {
        return toResponse(mapRepo.findById(id).orElseThrow());
    }

    @Transactional
    public void deleteMap(Long id) {
        mapRepo.deleteById(id);
    }

    private MapResponse toResponse(KnowledgeMap map) {
        MapResponse r = new MapResponse();
        r.setId(map.getId());
        r.setTitle(map.getTitle());
        r.setSubject(map.getSubject());
        r.setGrade(map.getGrade());
        r.setDescription(map.getDescription());
        r.setActive(map.isActive());
        r.setCreatedAt(map.getCreatedAt());
        r.setTeacherName(map.getTeacher().getName());
        r.setSubmissionCount(submissionRepo.countByMap(map));
        List<MapNode> nodes = nodeRepo.findByMapOrderByDisplayOrder(map);
        r.setNodes(nodes.stream().map(n -> {
            MapResponse.NodeResponse nr = new MapResponse.NodeResponse();
            nr.setId(n.getId());
            nr.setLabel(n.getLabel());
            nr.setSubLabel(n.getSubLabel());
            nr.setParentId(n.getParentId());
            nr.setPosX((int) n.getPosX());
            nr.setPosY((int) n.getPosY());
            nr.setDisplayOrder(n.getDisplayOrder());
            return nr;
        }).collect(Collectors.toList()));
        return r;
    }
}
