package com.example.collaboration.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final FrontendOriginProperties frontendOrigins;
    private final ChannelInterceptor webSocketAuthChannelInterceptor;

    public WebSocketConfig(
            FrontendOriginProperties frontendOrigins,
            WebSocketAuthChannelInterceptor webSocketAuthChannelInterceptor
    ) {
        this.frontendOrigins = frontendOrigins;
        this.webSocketAuthChannelInterceptor = webSocketAuthChannelInterceptor;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        if (frontendOrigins.wildcard()) {
            registry.addEndpoint("/ws")
                    .setAllowedOriginPatterns("*");
            return;
        }

        registry.addEndpoint("/ws")
                .setAllowedOrigins(frontendOrigins.origins().toArray(String[]::new));
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(webSocketAuthChannelInterceptor);
    }
}
