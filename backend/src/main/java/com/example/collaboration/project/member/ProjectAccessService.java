package com.example.collaboration.project.member;

import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.ProjectRepository;
import java.util.EnumSet;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectAccessService {

    private static final EnumSet<ProjectMemberRole> WRITE_ROLES = EnumSet.of(
            ProjectMemberRole.OWNER,
            ProjectMemberRole.EDITOR
    );

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;

    public ProjectAccessService(
            ProjectRepository projectRepository,
            ProjectMemberRepository projectMemberRepository
    ) {
        this.projectRepository = projectRepository;
        this.projectMemberRepository = projectMemberRepository;
    }

    @Transactional(readOnly = true)
    public Project requireReadableProject(Long userId, Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new NotFoundException("프로젝트를 찾을 수 없습니다."));

        if (isOwnerFallback(project, userId) || approvedRole(projectId, userId).isPresent()) {
            return project;
        }

        throw new NotFoundException("프로젝트를 찾을 수 없습니다.");
    }

    @Transactional(readOnly = true)
    public Project requireWritableProject(Long userId, Long projectId) {
        return requireProjectRole(userId, projectId, WRITE_ROLES);
    }

    @Transactional(readOnly = true)
    public Project requireOwnerProject(Long userId, Long projectId) {
        return requireProjectRole(userId, projectId, EnumSet.of(ProjectMemberRole.OWNER));
    }

    @Transactional(readOnly = true)
    public boolean canReadProject(Long userId, Long projectId) {
        return projectRepository.findById(projectId)
                .map(project -> isOwnerFallback(project, userId) || approvedRole(projectId, userId).isPresent())
                .orElse(false);
    }

    private Project requireProjectRole(Long userId, Long projectId, EnumSet<ProjectMemberRole> roles) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new NotFoundException("프로젝트를 찾을 수 없습니다."));

        if (isOwnerFallback(project, userId)) {
            return project;
        }

        ProjectMemberRole role = approvedRole(projectId, userId)
                .orElseThrow(() -> new NotFoundException("프로젝트를 찾을 수 없습니다."));

        if (!roles.contains(role)) {
            throw new NotFoundException("프로젝트를 찾을 수 없습니다.");
        }

        return project;
    }

    private Optional<ProjectMemberRole> approvedRole(Long projectId, Long userId) {
        return projectMemberRepository.findByProjectIdAndUserId(projectId, userId)
                .filter(member -> member.getStatus() == ProjectMemberStatus.APPROVED)
                .map(ProjectMember::getRole);
    }

    private boolean isOwnerFallback(Project project, Long userId) {
        return project.getOwner().getId().equals(userId);
    }
}
