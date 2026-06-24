package com.example.collaboration.auth;

import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RefreshTokenService {

    private static final int TOKEN_BYTE_LENGTH = 64;

    private final UserRepository userRepository;
    private final SecureRandom secureRandom = new SecureRandom();
    private final long expirationMillis;

    public RefreshTokenService(
            UserRepository userRepository,
            @Value("${app.jwt.refresh-expiration-ms}") long expirationMillis
    ) {
        this.userRepository = userRepository;
        this.expirationMillis = expirationMillis;
    }

    @Transactional
    public String issue(User user) {
        String token = generateToken();
        user.updateRefreshToken(hash(token), Instant.now().plusMillis(expirationMillis));
        return token;
    }

    @Transactional
    public RefreshTokenRotation validateAndRotate(String refreshToken) {
        String tokenHash = hash(refreshToken);
        User user = userRepository.findByRefreshToken(tokenHash)
                .orElseThrow(() -> new UnauthorizedException("Refresh Token이 유효하지 않습니다."));

        if (user.getRefreshTokenExpiresAt() == null || user.getRefreshTokenExpiresAt().isBefore(Instant.now())) {
            user.clearRefreshToken();
            throw new UnauthorizedException("Refresh Token이 만료되었습니다.");
        }

        String rotatedToken = issue(user);
        return new RefreshTokenRotation(user, rotatedToken);
    }

    @Transactional
    public void revoke(String refreshToken) {
        String tokenHash = hash(refreshToken);
        userRepository.findByRefreshToken(tokenHash).ifPresent(User::clearRefreshToken);
    }

    public long expirationMillis() {
        return expirationMillis;
    }

    public String hash(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hashed);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 알고리즘을 사용할 수 없습니다.", exception);
        }
    }

    private String generateToken() {
        byte[] bytes = new byte[TOKEN_BYTE_LENGTH];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public record RefreshTokenRotation(User user, String refreshToken) {
    }
}
