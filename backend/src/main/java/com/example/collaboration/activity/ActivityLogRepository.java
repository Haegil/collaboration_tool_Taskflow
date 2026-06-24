package com.example.collaboration.activity;

import java.util.List;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {

    List<ActivityLog> findTop50ByProjectIdOrderByCreatedAtDesc(Long projectId);

    List<ActivityLog> findTop50ByProjectIdAndTypeInOrderByCreatedAtDesc(
            Long projectId,
            Collection<ActivityLogType> types
    );

    @Modifying
    @Query("delete from ActivityLog activity where activity.project.id = :projectId")
    void deleteAllByProjectId(Long projectId);
}
