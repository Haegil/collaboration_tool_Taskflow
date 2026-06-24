package com.example.collaboration.github.dto;

import java.util.List;

public record GithubFileNodeResponse(
        String name,
        String path,
        String type,
        Long size,
        String htmlUrl,
        List<GithubFileNodeResponse> children
) {
}
