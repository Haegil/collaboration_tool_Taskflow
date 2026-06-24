package com.example.collaboration.message;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserImageUploadUsageRepository extends JpaRepository<UserImageUploadUsage, Long> {
    boolean existsByUser_Id(Long userId);
}
