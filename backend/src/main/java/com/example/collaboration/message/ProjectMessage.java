package com.example.collaboration.message;

import com.example.collaboration.project.Project;
import com.example.collaboration.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "project_messages")
public class ProjectMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_id", nullable = false)
    private User recipient;

    @Column(length = 1000)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "attachment_type", length = 20)
    private ProjectMessageAttachmentType attachmentType;

    @Column(name = "attachment_object_key", length = 500)
    private String attachmentObjectKey;

    @Column(name = "attachment_file_name", length = 255)
    private String attachmentFileName;

    @Column(name = "attachment_content_type", length = 100)
    private String attachmentContentType;

    @Column(name = "attachment_size")
    private Long attachmentSize;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public ProjectMessage(Project project, User author, User recipient, String content) {
        this(project, author, recipient, content, null, null, null, null, null);
    }

    public ProjectMessage(
            Project project,
            User author,
            User recipient,
            String content,
            ProjectMessageAttachmentType attachmentType,
            String attachmentObjectKey,
            String attachmentFileName,
            String attachmentContentType,
            Long attachmentSize
    ) {
        this.project = project;
        this.author = author;
        this.recipient = recipient;
        this.content = content;
        this.attachmentType = attachmentType;
        this.attachmentObjectKey = attachmentObjectKey;
        this.attachmentFileName = attachmentFileName;
        this.attachmentContentType = attachmentContentType;
        this.attachmentSize = attachmentSize;
    }

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
