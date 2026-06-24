package com.example.collaboration.document;

import com.example.collaboration.document.dto.ProjectDocumentEvent;
import com.example.collaboration.document.dto.ProjectDocumentResponse;
import java.time.Instant;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class ProjectDocumentEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public ProjectDocumentEventPublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publishCreated(ProjectDocumentResponse document, Long actorUserId) {
        publish(ProjectDocumentEventType.DOCUMENT_CREATED, document.projectId(), document, document.id(), actorUserId);
    }

    public void publishUpdated(ProjectDocumentResponse document, Long actorUserId) {
        publish(ProjectDocumentEventType.DOCUMENT_UPDATED, document.projectId(), document, document.id(), actorUserId);
    }

    public void publishDeleted(Long projectId, Long documentId, Long actorUserId) {
        publish(ProjectDocumentEventType.DOCUMENT_DELETED, projectId, null, documentId, actorUserId);
    }

    private void publish(
            ProjectDocumentEventType type,
            Long projectId,
            ProjectDocumentResponse document,
            Long documentId,
            Long actorUserId
    ) {
        Runnable sendEvent = () -> messagingTemplate.convertAndSend(
                "/topic/projects/" + projectId + "/documents",
                new ProjectDocumentEvent(type, projectId, document, documentId, actorUserId, Instant.now())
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
