package com.example.collaboration.project.member.dto;

import jakarta.validation.constraints.NotBlank;

public record ProjectInvitationAcceptRequest(
        @NotBlank(message = "초대 비밀번호를 입력해주세요.")
        String invitePassword
) {
}
