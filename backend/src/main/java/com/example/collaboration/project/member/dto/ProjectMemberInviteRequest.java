package com.example.collaboration.project.member.dto;

import com.example.collaboration.project.member.ProjectMemberRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectMemberInviteRequest(
        @NotBlank(message = "초대할 이메일을 입력해주세요.")
        @Email(message = "이메일 형식이 올바르지 않습니다.")
        String email,

        @NotNull(message = "멤버 권한을 선택해주세요.")
        ProjectMemberRole role,

        @NotBlank(message = "초대 비밀번호를 입력해주세요.")
        @Size(min = 4, max = 40, message = "초대 비밀번호는 4자 이상 40자 이하로 입력해주세요.")
        String invitePassword
) {
}
