package com.example.collaboration.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SignupRequest(
        @Email(message = "이메일 형식을 확인해주세요.")
        @NotBlank(message = "이메일을 입력해주세요.")
        String email,
        @NotBlank(message = "비밀번호를 입력해주세요.")
        @Size(min = 8, max = 100, message = "비밀번호는 8자 이상 입력해주세요.")
        @Pattern(regexp = "^[A-Za-z0-9!@#$%^&*]+$", message = "비밀번호는 영문 대소문자, 숫자, !@#$%^&*만 사용할 수 있습니다.")
        String password,
        @NotBlank @Size(min = 2, max = 30) String nickname
) {
}
