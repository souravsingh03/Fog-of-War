package com.fogofwar.repository;

import com.fogofwar.model.KnowledgeMap;
import com.fogofwar.model.StudentSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentSubmissionRepository extends JpaRepository<StudentSubmission, Long> {
    List<StudentSubmission> findByMap(KnowledgeMap map);
    long countByMap(KnowledgeMap map);
    boolean existsByMapAndSessionId(KnowledgeMap map, String sessionId);
}
