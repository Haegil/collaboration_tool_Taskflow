package com.example.collaboration.project.link;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ProjectLinkRepository extends JpaRepository<ProjectLink, Long> {
    List<ProjectLink> findAllByProjectIdOrderByTypeAscUpdatedAtDesc(Long projectId);

    Optional<ProjectLink> findByIdAndProjectId(Long id, Long projectId);

    @Modifying
    @Query("delete from ProjectLink link where link.project.id = :projectId")
    void deleteAllByProjectId(Long projectId);
}
