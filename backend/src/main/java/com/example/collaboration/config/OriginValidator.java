package com.example.collaboration.config;

import com.example.collaboration.common.exception.UnauthorizedException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

@Component
public class OriginValidator {

    private final FrontendOriginProperties frontendOrigins;

    public OriginValidator(FrontendOriginProperties frontendOrigins) {
        this.frontendOrigins = frontendOrigins;
    }

    public void validate(HttpServletRequest request) {
        if (frontendOrigins.origins().isEmpty() || frontendOrigins.wildcard()) {
            return;
        }

        String origin = request.getHeader("Origin");
        String referer = request.getHeader("Referer");

        if (frontendOrigins.isAllowed(origin) || frontendOrigins.isAllowed(referer)) {
            return;
        }

        throw new UnauthorizedException("허용되지 않은 요청 출처입니다.");
    }
}
