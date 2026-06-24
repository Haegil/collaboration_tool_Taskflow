package com.example.collaboration.document;

import com.example.collaboration.project.Project;
import com.example.collaboration.task.Task;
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
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "project_documents")
public class ProjectDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id")
    private Task task;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private ProjectDocument parent;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProjectDocumentType type = ProjectDocumentType.DOCUMENT;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(length = 5000)
    private String content;

    @Column(nullable = false)
    private boolean pinned;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public ProjectDocument(
            Project project,
            User author,
            Task task,
            ProjectDocument parent,
            ProjectDocumentType type,
            String title,
            String content,
            boolean pinned,
            int sortOrder
    ) {
        this.project = project;
        this.author = author;
        this.task = task;
        this.parent = parent;
        this.type = type;
        this.title = title;
        this.content = content;
        this.pinned = pinned;
        this.sortOrder = sortOrder;
    }

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }

    public void update(Task task, ProjectDocument parent, ProjectDocumentType type, String title, String content, boolean pinned, int sortOrder) {
        this.task = task;
        this.parent = parent;
        this.type = type;
        this.title = title;
        this.content = content;
        this.pinned = pinned;
        this.sortOrder = sortOrder;
    }
}
