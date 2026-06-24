package com.example.collaboration.project.link;

import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.link.dto.ProjectLinkRequest;
import com.example.collaboration.project.link.dto.ProjectLinkResponse;
import com.example.collaboration.project.member.ProjectAccessService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectLinkService {

    private final ProjectAccessService projectAccessService;
    private final ProjectLinkRepository projectLinkRepository;

    public ProjectLinkService(ProjectAccessService projectAccessService, ProjectLinkRepository projectLinkRepository) {
        this.projectAccessService = projectAccessService;
        this.projectLinkRepository = projectLinkRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectLinkResponse> findLinks(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return projectLinkRepository.findAllByProjectIdOrderByTypeAscUpdatedAtDesc(projectId)
                .stream()
                .map(ProjectLinkResponse::from)
                .toList();
    }

    @Transactional
    public ProjectLinkResponse create(Long userId, Long projectId, ProjectLinkRequest request) {
        Project project = projectAccessService.requireOwnerProject(userId, projectId);
        ProjectLink link = new ProjectLink(
                project,
                request.type(),
                request.title().trim(),
                request.url().trim(),
                normalizeDescription(request.description())
        );
        return ProjectLinkResponse.from(projectLinkRepository.save(link));
    }

    @Transactional
    public ProjectLinkResponse update(Long userId, Long projectId, Long linkId, ProjectLinkRequest request) {
        projectAccessService.requireOwnerProject(userId, projectId);
        ProjectLink link = projectLinkRepository.findByIdAndProjectId(linkId, projectId)
                .orElseThrow(() -> new NotFoundException("프로젝트 링크를 찾을 수 없습니다."));
        link.update(request.type(), request.title().trim(), request.url().trim(), normalizeDescription(request.description()));
        return ProjectLinkResponse.from(link);
    }

    @Transactional
    public void delete(Long userId, Long projectId, Long linkId) {
        projectAccessService.requireOwnerProject(userId, projectId);
        ProjectLink link = projectLinkRepository.findByIdAndProjectId(linkId, projectId)
                .orElseThrow(() -> new NotFoundException("프로젝트 링크를 찾을 수 없습니다."));
        projectLinkRepository.delete(link);
    }

    private String normalizeDescription(String description) {
        if (description == null || description.isBlank()) {
            return null;
        }
        return description.trim();
    }
}
