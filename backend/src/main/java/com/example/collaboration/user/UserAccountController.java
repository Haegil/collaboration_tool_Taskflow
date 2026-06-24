package com.example.collaboration.user;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.auth.dto.UserResponse;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.user.dto.PasswordChangeRequest;
import com.example.collaboration.user.dto.UserProfileRequest;
import com.example.collaboration.user.dto.UserSettingsRequest;
import com.example.collaboration.user.dto.UserSettingsResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users/me")
public class UserAccountController {

    private final UserAccountService userAccountService;

    public UserAccountController(UserAccountService userAccountService) {
        this.userAccountService = userAccountService;
    }

    @PatchMapping("/profile")
    public UserResponse updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UserProfileRequest request
    ) {
        return userAccountService.updateProfile(requirePrincipal(principal).id(), request);
    }

    @PostMapping("/password")
    public ResponseEntity<Void> changePassword(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PasswordChangeRequest request
    ) {
        userAccountService.changePassword(requirePrincipal(principal).id(), request);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/settings")
    public UserSettingsResponse findSettings(@AuthenticationPrincipal UserPrincipal principal) {
        return userAccountService.findSettings(requirePrincipal(principal).id());
    }

    @PatchMapping("/settings")
    public UserSettingsResponse updateSettings(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UserSettingsRequest request
    ) {
        return userAccountService.updateSettings(requirePrincipal(principal).id(), request);
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
