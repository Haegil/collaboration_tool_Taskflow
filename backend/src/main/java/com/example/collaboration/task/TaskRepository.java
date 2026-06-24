package com.example.collaboration.task;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findAllByProject_IdAndProject_Owner_IdOrderByStatusAscPositionAsc(Long projectId, Long ownerId);

    List<Task> findAllByProjectIdOrderByStatusAscPositionAsc(Long projectId);

    Optional<Task> findByIdAndProject_Owner_Id(Long id, Long ownerId);

    int countByProjectIdAndStatus(Long projectId, TaskStatus status);

    List<Task> findAllByProject_IdAndProject_Owner_IdAndIdIn(Long projectId, Long ownerId, List<Long> ids);

    List<Task> findAllByProjectIdAndIdIn(Long projectId, List<Long> ids);

    @Modifying
    @Query("delete from Task task where task.project.id = :projectId")
    void deleteAllByProjectId(Long projectId);
}
