package com.fogofwar.repository;

import com.fogofwar.model.MapNode;
import com.fogofwar.model.KnowledgeMap;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MapNodeRepository extends JpaRepository<MapNode, Long> {
    List<MapNode> findByMapOrderByDisplayOrder(KnowledgeMap map);
    void deleteByMap(KnowledgeMap map);
}
