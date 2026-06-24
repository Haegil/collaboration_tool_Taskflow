package com.example.collaboration.task;

import com.example.collaboration.task.dto.TaskEvent;
import com.example.collaboration.task.dto.TaskResponse;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
public class TaskEventPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public TaskEventPublisher(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void publishCreated(TaskResponse task, Long actorUserId) {
        publish(TaskEventType.TASK_CREATED, task.projectId(), task, task.id(), actorUserId);
    }

    public void publishUpdated(TaskResponse task, Long actorUserId) {
        publish(TaskEventType.TASK_UPDATED, task.projectId(), task, task.id(), actorUserId);
    }

    public void publishMoved(TaskResponse task, Long actorUserId) {
        publish(TaskEventType.TASK_MOVED, task.projectId(), task, task.id(), actorUserId);
    }

    public void publishDeleted(Long projectId, Long taskId, Long actorUserId) {
        publish(TaskEventType.TASK_DELETED, projectId, null, taskId, actorUserId);
    }

    private void publish(TaskEventType type, Long projectId, TaskResponse task, Long taskId, Long actorUserId) {
        messagingTemplate.convertAndSend(
                "/topic/projects/" + projectId + "/tasks",
                TaskEvent.of(type, projectId, task, taskId, actorUserId)
        );
    }
}
