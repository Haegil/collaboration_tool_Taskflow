package com.example.collaboration.project.member;

import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.ConflictException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.dto.ProjectMemberInviteRequest;
import com.example.collaboration.project.member.dto.ProjectMemberResponse;
import com.example.collaboration.project.member.dto.ProjectMemberRoleRequest;
import com.example.collaboration.project.member.dto.ProjectInvitationAcceptRequest;
import com.example.collaboration.project.member.dto.ProjectInvitationResponse;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import java.util.List;
import java.util.Set;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectMemberService {

    private final ProjectAccessService projectAccessService;
    private final ProjectInvitationEventPublisher projectInvitationEventPublisher;
    private final ProjectMembershipEventPublisher projectMembershipEventPublisher;
    private final ProjectMemberRepository projectMemberRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ProjectMemberService(
            ProjectAccessService projectAccessService,
            ProjectInvitationEventPublisher projectInvitationEventPublisher,
            ProjectMembershipEventPublisher projectMembershipEventPublisher,
            ProjectMemberRepository projectMemberRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.projectAccessService = projectAccessService;
        this.projectInvitationEventPublisher = projectInvitationEventPublisher;
        this.projectMembershipEventPublisher = projectMembershipEventPublisher;
        this.projectMemberRepository = projectMemberRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<ProjectMemberResponse> findMembers(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return projectMemberRepository.findAllByProjectIdOrderByRequestedAtAsc(projectId)
                .stream()
                .filter(member -> member.getStatus() != ProjectMemberStatus.REJECTED)
                .map(ProjectMemberResponse::from)
                .toList();
    }

    @Transactional
    public ProjectMemberResponse inviteMember(Long ownerId, Long projectId, ProjectMemberInviteRequest request) {
        Project project = projectAccessService.requireOwnerProject(ownerId, projectId);
        ProjectMemberRole role = validateAssignableRole(request.role());
        User user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new NotFoundException("초대할 사용자를 찾을 수 없습니다."));

        if (project.getOwner().getId().equals(user.getId())) {
            throw new BadRequestException("프로젝트 owner는 이미 멤버입니다.");
        }

        ProjectMember existingMember = projectMemberRepository.findByProjectIdAndUserId(projectId, user.getId()).orElse(null);
        if (existingMember != null) {
            if (existingMember.getStatus() == ProjectMemberStatus.REJECTED) {
                existingMember.reinvite(role, passwordEncoder.encode(request.invitePassword()));
                ProjectInvitationResponse invitation = ProjectInvitationResponse.from(existingMember);
                projectInvitationEventPublisher.publishCreated(invitation, user.getId(), existingMember.getId());
                return ProjectMemberResponse.from(existingMember);
            }
            throw new ConflictException(existingMember.getStatus() == ProjectMemberStatus.PENDING ? "이미 대기 중인 초대가 있습니다." : "이미 프로젝트 멤버입니다.");
        }

        ProjectMember member = new ProjectMember(project, user, role, ProjectMemberStatus.PENDING, passwordEncoder.encode(request.invitePassword()));
        ProjectMember savedMember = projectMemberRepository.save(member);
        ProjectInvitationResponse invitation = ProjectInvitationResponse.from(savedMember);
        projectInvitationEventPublisher.publishCreated(invitation, user.getId(), savedMember.getId());
        return ProjectMemberResponse.from(savedMember);
    }

    @Transactional(readOnly = true)
    public List<ProjectInvitationResponse> findPendingInvitations(Long userId) {
        return projectMemberRepository.findAllByUserIdAndStatusOrderByRequestedAtDesc(userId, ProjectMemberStatus.PENDING)
                .stream()
                .map(ProjectInvitationResponse::from)
                .toList();
    }

    @Transactional
    public ProjectMemberResponse acceptInvitation(Long userId, Long memberId, ProjectInvitationAcceptRequest request) {
        ProjectMember member = findPendingInvitation(userId, memberId);
        if (member.getInvitePasswordHash() == null) {
            throw new BadRequestException("초대 비밀번호가 설정되지 않았습니다. OWNER에게 재초대를 요청해주세요.");
        }
        if (!passwordEncoder.matches(request.invitePassword(), member.getInvitePasswordHash())) {
            throw new BadRequestException("초대 비밀번호가 올바르지 않습니다.");
        }

        member.approve(member.getRole());
        projectInvitationEventPublisher.publishUpdated(userId, memberId);
        ProjectMemberResponse response = ProjectMemberResponse.from(member);
        publishMembersChanged(member.getProject(), userId, memberId, response);
        return response;
    }

    @Transactional
    public void rejectInvitation(Long userId, Long memberId) {
        ProjectMember member = findPendingInvitation(userId, memberId);
        member.reject();
        projectInvitationEventPublisher.publishUpdated(userId, memberId);
        publishMembersChanged(member.getProject(), userId, memberId, null);
    }

    @Transactional
    public ProjectMemberResponse changeRole(Long ownerId, Long projectId, Long memberId, ProjectMemberRoleRequest request) {
        projectAccessService.requireOwnerProject(ownerId, projectId);
        ProjectMember member = findManagedMember(projectId, memberId);
        member.changeRole(validateAssignableRole(request.role()));
        ProjectMemberResponse response = ProjectMemberResponse.from(member);
        publishMembersChanged(member.getProject(), member.getUser().getId(), memberId, response);
        return response;
    }

    @Transactional
    public void removeMember(Long ownerId, Long projectId, Long memberId) {
        projectAccessService.requireOwnerProject(ownerId, projectId);
        ProjectMember member = findManagedMember(projectId, memberId);
        Long removedUserId = member.getUser().getId();
        Project project = member.getProject();
        projectMemberRepository.delete(member);
        projectMembershipEventPublisher.publish(
                ProjectMembershipEventType.PROJECT_ACCESS_REMOVED,
                projectId,
                removedUserId,
                memberId,
                null,
                Set.of(ownerId, removedUserId)
        );
    }

    private ProjectMember findManagedMember(Long projectId, Long memberId) {
        ProjectMember member = projectMemberRepository.findByIdAndProjectId(memberId, projectId)
                .orElseThrow(() -> new NotFoundException("멤버를 찾을 수 없습니다."));
        if (member.getRole() == ProjectMemberRole.OWNER) {
            throw new BadRequestException("OWNER 멤버십은 이 화면에서 변경할 수 없습니다.");
        }
        return member;
    }

    private ProjectMember findPendingInvitation(Long userId, Long memberId) {
        ProjectMember member = projectMemberRepository.findById(memberId)
                .orElseThrow(() -> new NotFoundException("초대를 찾을 수 없습니다."));
        if (!member.getUser().getId().equals(userId) || member.getStatus() != ProjectMemberStatus.PENDING) {
            throw new NotFoundException("초대를 찾을 수 없습니다.");
        }
        return member;
    }

    private ProjectMemberRole validateAssignableRole(ProjectMemberRole role) {
        if (role == ProjectMemberRole.OWNER) {
            throw new BadRequestException("초대 권한은 EDITOR 또는 VIEWER만 선택할 수 있습니다.");
        }
        return role;
    }

    private void publishMembersChanged(
            Project project,
            Long affectedUserId,
            Long memberId,
            ProjectMemberResponse member
    ) {
        projectMembershipEventPublisher.publish(
                ProjectMembershipEventType.MEMBERS_CHANGED,
                project.getId(),
                affectedUserId,
                memberId,
                member,
                Set.of(project.getOwner().getId(), affectedUserId)
        );
    }
}
