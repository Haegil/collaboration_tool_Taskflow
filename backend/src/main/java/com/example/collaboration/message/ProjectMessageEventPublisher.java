package com.example.collaboration.message;

import com.example.collaboration.message.dto.ProjectMessageEvent;
import com.example.collaboration.message.dto.ProjectMessageResponse;
import java.time.Instant;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
public class ProjectMessageEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public ProjectMessageEventPublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publishCreated(ProjectMessageResponse message, Long actorUserId) {
        publish(new ProjectMessageEvent(
                ProjectMessageEventType.MESSAGE_CREATED,
                message.projectId(),
                message,
                message.id(),
                actorUserId,
                message.recipientUserId(),
                Instant.now()
        ));
    }

    public void publishDeleted(Long projectId, Long messageId, Long actorUserId, Long recipientUserId) {
        publish(new ProjectMessageEvent(
                ProjectMessageEventType.MESSAGE_DELETED,
                projectId,
                null,
                messageId,
                actorUserId,
                recipientUserId,
                Instant.now()
        ));
    }

    private void publish(ProjectMessageEvent event) {
        messagingTemplate.convertAndSend("/topic/users/" + event.actorUserId() + "/messages", event);
        if (!event.actorUserId().equals(event.recipientUserId())) {
            messagingTemplate.convertAndSend("/topic/users/" + event.recipientUserId() + "/messages", event);
        }
    }
}
