package com.example.collaboration.document.dto;

import com.example.collaboration.document.ProjectDocumentType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectDocumentRequest(
        ProjectDocumentType type,

        Long parentId,

        @NotBlank(message = "문서 제목을 입력해주세요.")
        @Size(max = 120, message = "문서 제목은 120자 이하로 입력해주세요.")
        String title,

        @Size(max = 5000, message = "문서 내용은 5000자 이하로 입력해주세요.")
        String content,

        Boolean pinned,

        Long taskId,

        Integer sortOrder
) {
}
