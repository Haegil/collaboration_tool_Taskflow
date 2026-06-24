package com.example.collaboration.project.member;

import com.example.collaboration.project.member.dto.ProjectMembershipEvent;
import com.example.collaboration.project.member.dto.ProjectMemberResponse;
import java.util.Collection;
import java.util.List;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class ProjectMembershipEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public ProjectMembershipEventPublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publish(
            ProjectMembershipEventType type,
            Long projectId,
            Long affectedUserId,
            Long memberId,
            ProjectMemberResponse member,
            Collection<Long> recipientUserIds
    ) {
        ProjectMembershipEvent event = ProjectMembershipEvent.of(
                type,
                projectId,
                affectedUserId,
                memberId,
                member
        );
        List<Long> recipients = recipientUserIds.stream()
                .distinct()
                .toList();
        Runnable sendEvent = () -> recipients.forEach(userId -> messagingTemplate.convertAndSend(
                        "/topic/users/" + userId + "/project-memberships",
                        event
                ));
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
