package com.example.collaboration.message.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectMessageImageUploadRequest(
        @NotNull(message = "대화 상대를 선택해주세요.")
        Long recipientUserId,

        @NotBlank(message = "파일 이름이 필요합니다.")
        @Size(max = 255, message = "파일 이름은 255자 이하로 입력해주세요.")
        String fileName,

        @NotBlank(message = "파일 형식이 필요합니다.")
        @Size(max = 100, message = "파일 형식은 100자 이하로 입력해주세요.")
        String contentType,

        @NotNull(message = "파일 크기가 필요합니다.")
        @Min(value = 1, message = "빈 파일은 업로드할 수 없습니다.")
        @Max(value = 1073741824, message = "파일 크기가 너무 큽니다.")
        Long size
) {
}
