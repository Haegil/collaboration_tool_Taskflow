package com.example.collaboration.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record PasswordChangeRequest(
        @NotBlank String currentPassword,
        @NotBlank
        @Pattern(regexp = "^[A-Za-z0-9!@#$%^&*]{8,100}$", message = "비밀번호는 8자 이상이며 영문 대소문자, 숫자, !@#$%^&*만 사용할 수 있습니다.")
        String newPassword
) {
}
