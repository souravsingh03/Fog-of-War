package com.fogofwar.repository;

import com.fogofwar.model.NodeRating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface NodeRatingRepository extends JpaRepository<NodeRating, Long> {

    @Query("SELECT r FROM NodeRating r WHERE r.submission.map.id = :mapId")
    List<NodeRating> findAllByMapId(@Param("mapId") Long mapId);
}
