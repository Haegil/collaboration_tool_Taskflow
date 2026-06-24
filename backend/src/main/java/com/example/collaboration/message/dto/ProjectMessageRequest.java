package com.example.collaboration.message.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectMessageRequest(
        @NotBlank(message = "메시지를 입력해주세요.")
        @Size(max = 1000, message = "메시지는 1000자 이하로 입력해주세요.")
        String content,

        @NotNull(message = "대화 상대를 선택해주세요.")
        Long recipientUserId
) {
}
