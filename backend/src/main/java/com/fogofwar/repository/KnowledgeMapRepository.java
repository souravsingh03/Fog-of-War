package com.fogofwar.repository;

import com.fogofwar.model.KnowledgeMap;
import com.fogofwar.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface KnowledgeMapRepository extends JpaRepository<KnowledgeMap, Long> {
    List<KnowledgeMap> findByTeacher(User teacher);
    List<KnowledgeMap> findByActiveTrue();
}
