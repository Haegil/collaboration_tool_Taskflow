package com.example.collaboration.auth;

import com.example.collaboration.config.AuthCookieProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

@Component
public class RefreshTokenCookie {

    public static final String NAME = "refreshToken";
    private static final String PATH = "/api/auth";

    private final RefreshTokenService refreshTokenService;
    private final AuthCookieProperties properties;

    public RefreshTokenCookie(RefreshTokenService refreshTokenService, AuthCookieProperties properties) {
        this.refreshTokenService = refreshTokenService;
        this.properties = properties;
    }

    public ResponseCookie create(String refreshToken) {
        return ResponseCookie.from(NAME, refreshToken)
                .httpOnly(true)
                .secure(properties.secure())
                .sameSite(properties.sameSite())
                .path(PATH)
                .maxAge(refreshTokenService.expirationMillis() / 1000)
                .build();
    }

    public ResponseCookie clear() {
        return ResponseCookie.from(NAME, "")
                .httpOnly(true)
                .secure(properties.secure())
                .sameSite(properties.sameSite())
                .path(PATH)
                .maxAge(0)
                .build();
    }
}
