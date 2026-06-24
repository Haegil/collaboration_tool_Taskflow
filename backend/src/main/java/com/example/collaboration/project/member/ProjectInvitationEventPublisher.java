package com.example.collaboration.project.member;

import com.example.collaboration.project.member.dto.ProjectInvitationEvent;
import com.example.collaboration.project.member.dto.ProjectInvitationResponse;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class ProjectInvitationEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public ProjectInvitationEventPublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publishCreated(ProjectInvitationResponse invitation, Long userId, Long memberId) {
        publish(ProjectInvitationEventType.INVITATION_CREATED, invitation, userId, memberId);
    }

    public void publishUpdated(Long userId, Long memberId) {
        publish(ProjectInvitationEventType.INVITATION_UPDATED, null, userId, memberId);
    }

    private void publish(ProjectInvitationEventType type, ProjectInvitationResponse invitation, Long userId, Long memberId) {
        Runnable sendEvent = () -> messagingTemplate.convertAndSend(
                "/topic/users/" + userId + "/invitations",
                ProjectInvitationEvent.of(type, userId, invitation, memberId)
        );
        if (!TransactionSynchronizationManager.isActualTransactionActive()) {
            sendEvent.run();
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                sendEvent.run();
            }
        });
    }
}
