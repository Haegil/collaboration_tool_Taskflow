package com.example.collaboration.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class AuthCookieProperties {

    private final boolean secure;
    private final String sameSite;

    public AuthCookieProperties(
            @Value("${app.auth.refresh-cookie-secure}") boolean secure,
            @Value("${app.auth.refresh-cookie-same-site}") String sameSite
    ) {
        this.secure = secure;
        this.sameSite = sameSite;
    }

    public boolean secure() {
        return secure;
    }

    public String sameSite() {
        return sameSite;
    }
}
