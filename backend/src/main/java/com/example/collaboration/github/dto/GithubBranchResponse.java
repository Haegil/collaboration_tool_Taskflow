package com.example.collaboration.github.dto;

public record GithubBranchResponse(
        String name,
        boolean protectedBranch
) {
}
