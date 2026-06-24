package com.example.collaboration.project.member;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {

    List<ProjectMember> findAllByProjectIdOrderByRequestedAtAsc(Long projectId);

    List<ProjectMember> findAllByProjectIdAndStatusOrderByRequestedAtAsc(
            Long projectId,
            ProjectMemberStatus status
    );

    List<ProjectMember> findAllByUserIdAndStatusOrderByRequestedAtDesc(Long userId, ProjectMemberStatus status);

    Optional<ProjectMember> findByProjectIdAndUserId(Long projectId, Long userId);

    Optional<ProjectMember> findByIdAndProjectId(Long id, Long projectId);

    boolean existsByProjectIdAndUserIdAndStatus(Long projectId, Long userId, ProjectMemberStatus status);

    @Modifying
    @Query("delete from ProjectMember member where member.project.id = :projectId")
    void deleteAllByProjectId(Long projectId);
}
