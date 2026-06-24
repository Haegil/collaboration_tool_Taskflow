package com.example.collaboration.config;

import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class FrontendOriginProperties {

    private final List<String> origins;
    private final boolean wildcard;

    public FrontendOriginProperties(@Value("${app.cors.frontend-origin}") String frontendOrigin) {
        this.origins = Arrays.stream(frontendOrigin.split(","))
                .map(String::trim)
                .filter(StringUtils::hasText)
                .toList();
        this.wildcard = origins.contains("*");
    }

    public List<String> origins() {
        return origins;
    }

    public boolean wildcard() {
        return wildcard;
    }

    public boolean isAllowed(String originOrReferer) {
        if (wildcard) {
            return true;
        }

        if (!StringUtils.hasText(originOrReferer)) {
            return false;
        }

        return origins.stream().anyMatch(allowedOrigin ->
                originOrReferer.equals(allowedOrigin) || originOrReferer.startsWith(allowedOrigin + "/"));
    }
}
