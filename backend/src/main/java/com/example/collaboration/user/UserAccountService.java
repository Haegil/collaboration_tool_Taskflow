package com.example.collaboration.user;

import com.example.collaboration.auth.dto.UserResponse;
import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.user.dto.PasswordChangeRequest;
import com.example.collaboration.user.dto.UserProfileRequest;
import com.example.collaboration.user.dto.UserSettingsRequest;
import com.example.collaboration.user.dto.UserSettingsResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserAccountService {

    private final UserRepository userRepository;
    private final UserSettingsRepository userSettingsRepository;
    private final PasswordEncoder passwordEncoder;

    public UserAccountService(
            UserRepository userRepository,
            UserSettingsRepository userSettingsRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.userSettingsRepository = userSettingsRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UserProfileRequest request) {
        User user = findUser(userId);
        user.updateProfile(
                request.nickname().trim(),
                normalizeOptional(request.displayName()),
                normalizeOptional(request.avatarUrl())
        );
        return UserResponse.from(user);
    }

    @Transactional
    public void changePassword(Long userId, PasswordChangeRequest request) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("현재 비밀번호가 올바르지 않습니다.");
        }
        user.changePassword(passwordEncoder.encode(request.newPassword()));
        user.clearRefreshToken();
    }

    @Transactional
    public UserSettingsResponse findSettings(Long userId) {
        UserSettings settings = userSettingsRepository.findByUserId(userId)
                .orElseGet(() -> userSettingsRepository.save(new UserSettings(findUser(userId))));
        return UserSettingsResponse.from(settings);
    }

    @Transactional
    public UserSettingsResponse updateSettings(Long userId, UserSettingsRequest request) {
        UserSettings settings = userSettingsRepository.findByUserId(userId)
                .orElseGet(() -> userSettingsRepository.save(new UserSettings(findUser(userId))));
        settings.update(
                normalizeChoice(request.density(), "comfortable"),
                normalizeChoice(request.language(), "ko"),
                request.notifyInvitations() == null || request.notifyInvitations(),
                request.notifyMessages() == null || request.notifyMessages(),
                request.notifyDocuments() == null || request.notifyDocuments(),
                request.notifyCards() == null || request.notifyCards(),
                request.notifyMentions() == null || request.notifyMentions()
        );
        return UserSettingsResponse.from(settings);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private String normalizeChoice(String value, String defaultValue) {
        if (value == null || value.isBlank()) {
            return defaultValue;
        }
        return value.trim();
    }
}
