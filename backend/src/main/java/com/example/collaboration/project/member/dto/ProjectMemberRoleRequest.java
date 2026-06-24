package com.example.collaboration.project.member.dto;

import com.example.collaboration.project.member.ProjectMemberRole;
import jakarta.validation.constraints.NotNull;

public record ProjectMemberRoleRequest(
        @NotNull(message = "멤버 권한을 선택해주세요.")
        ProjectMemberRole role
) {
}
