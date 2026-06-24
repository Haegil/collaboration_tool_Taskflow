package com.example.collaboration.auth;

import com.example.collaboration.auth.RefreshTokenService.RefreshTokenRotation;
import com.example.collaboration.auth.dto.AuthResponse;
import com.example.collaboration.auth.dto.LoginRequest;
import com.example.collaboration.auth.dto.SignupRequest;
import com.example.collaboration.auth.dto.TokenResponse;
import com.example.collaboration.auth.dto.UserResponse;
import com.example.collaboration.common.exception.ConflictException;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider,
            RefreshTokenService refreshTokenService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.refreshTokenService = refreshTokenService;
    }

    @Transactional
    public UserResponse signup(SignupRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("이미 가입된 이메일입니다.");
        }

        User user = new User(email, passwordEncoder.encode(request.password()), request.nickname().trim());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public LoginResult login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UnauthorizedException("이메일 또는 비밀번호가 올바르지 않습니다."));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorizedException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }

        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getEmail());
        String refreshToken = refreshTokenService.issue(user);
        return new LoginResult(new AuthResponse(accessToken, UserResponse.from(user)), refreshToken);
    }

    @Transactional
    public LoginResult refresh(String refreshToken) {
        RefreshTokenRotation rotation = refreshTokenService.validateAndRotate(refreshToken);
        User user = rotation.user();
        String accessToken = jwtTokenProvider.createAccessToken(user.getId(), user.getEmail());
        return new LoginResult(new AuthResponse(accessToken, UserResponse.from(user)), rotation.refreshToken());
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokenService.revoke(refreshToken);
    }

    @Transactional(readOnly = true)
    public UserResponse me(UserPrincipal principal) {
        User user = userRepository.findById(principal.id())
                .orElseThrow(() -> new UnauthorizedException("사용자 정보를 찾을 수 없습니다."));
        return UserResponse.from(user);
    }

    public TokenResponse tokenOnly(LoginResult result) {
        return new TokenResponse(result.response().accessToken());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    public record LoginResult(AuthResponse response, String refreshToken) {
    }
}
