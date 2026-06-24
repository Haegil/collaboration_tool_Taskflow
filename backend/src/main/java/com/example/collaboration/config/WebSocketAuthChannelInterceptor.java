package com.example.collaboration.config;

import com.example.collaboration.auth.JwtTokenProvider;
import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.project.member.ProjectAccessService;
import java.security.Principal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class WebSocketAuthChannelInterceptor implements ChannelInterceptor {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final Pattern TASK_TOPIC_PATTERN = Pattern.compile("^/topic/projects/(\\d+)/tasks$");
    private static final Pattern DOCUMENT_TOPIC_PATTERN = Pattern.compile("^/topic/projects/(\\d+)/documents$");
    private static final Pattern MESSAGE_TOPIC_PATTERN = Pattern.compile("^/topic/users/(\\d+)/messages$");
    private static final Pattern INVITATION_TOPIC_PATTERN = Pattern.compile("^/topic/users/(\\d+)/invitations$");
    private static final Pattern MEMBERSHIP_TOPIC_PATTERN = Pattern.compile("^/topic/users/(\\d+)/project-memberships$");

    private final JwtTokenProvider jwtTokenProvider;
    private final ProjectAccessService projectAccessService;

    public WebSocketAuthChannelInterceptor(JwtTokenProvider jwtTokenProvider, ProjectAccessService projectAccessService) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.projectAccessService = projectAccessService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            authenticate(accessor);
        }

        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            authorizeSubscription(accessor);
        }

        return message;
    }

    private void authenticate(StompHeaderAccessor accessor) {
        String authorization = accessor.getFirstNativeHeader("Authorization");
        if (!StringUtils.hasText(authorization) || !authorization.startsWith(BEARER_PREFIX)) {
            throw new AccessDeniedException("WebSocket 인증 토큰이 없습니다.");
        }

        String token = authorization.substring(BEARER_PREFIX.length());
        UserPrincipal principal = jwtTokenProvider.parse(token);
        accessor.setUser(new StompUserPrincipal(principal));
    }

    private void authorizeSubscription(StompHeaderAccessor accessor) {
        UserPrincipal principal = resolvePrincipal(accessor);
        String destination = accessor.getDestination();
        if (!StringUtils.hasText(destination)) {
            throw new AccessDeniedException("구독 destination이 없습니다.");
        }

        Matcher matcher = TASK_TOPIC_PATTERN.matcher(destination);
        if (matcher.matches()) {
            Long projectId = Long.valueOf(matcher.group(1));
            if (!projectAccessService.canReadProject(principal.id(), projectId)) {
                throw new AccessDeniedException("프로젝트 구독 권한이 없습니다.");
            }
            return;
        }

        Matcher messageMatcher = MESSAGE_TOPIC_PATTERN.matcher(destination);
        if (messageMatcher.matches()) {
            Long userId = Long.valueOf(messageMatcher.group(1));
            if (!principal.id().equals(userId)) {
                throw new AccessDeniedException("개인 메시지 구독 권한이 없습니다.");
            }
            return;
        }

        Matcher documentMatcher = DOCUMENT_TOPIC_PATTERN.matcher(destination);
        if (documentMatcher.matches()) {
            Long projectId = Long.valueOf(documentMatcher.group(1));
            if (!projectAccessService.canReadProject(principal.id(), projectId)) {
                throw new AccessDeniedException("프로젝트 문서 구독 권한이 없습니다.");
            }
            return;
        }

        Matcher invitationMatcher = INVITATION_TOPIC_PATTERN.matcher(destination);
        if (invitationMatcher.matches()) {
            Long userId = Long.valueOf(invitationMatcher.group(1));
            if (!principal.id().equals(userId)) {
                throw new AccessDeniedException("초대 알림 구독 권한이 없습니다.");
            }
            return;
        }

        Matcher membershipMatcher = MEMBERSHIP_TOPIC_PATTERN.matcher(destination);
        if (membershipMatcher.matches()) {
            Long userId = Long.valueOf(membershipMatcher.group(1));
            if (!principal.id().equals(userId)) {
                throw new AccessDeniedException("프로젝트 멤버십 구독 권한이 없습니다.");
            }
        }
    }

    private UserPrincipal resolvePrincipal(SimpMessageHeaderAccessor accessor) {
        Principal user = accessor.getUser();
        if (user instanceof StompUserPrincipal stompUserPrincipal) {
            return stompUserPrincipal.userPrincipal();
        }
        throw new AccessDeniedException("WebSocket 인증 정보가 없습니다.");
    }

    private record StompUserPrincipal(UserPrincipal userPrincipal) implements Principal {
        @Override
        public String getName() {
            return String.valueOf(userPrincipal.id());
        }
    }
}
