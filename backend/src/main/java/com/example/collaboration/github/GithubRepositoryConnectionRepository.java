package com.example.collaboration.github;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GithubRepositoryConnectionRepository extends JpaRepository<GithubRepositoryConnection, Long> {

    Optional<GithubRepositoryConnection> findByProjectId(Long projectId);

    void deleteAllByProjectId(Long projectId);
}
