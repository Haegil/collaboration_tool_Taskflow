package com.example.collaboration.message;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProjectMessageRepository extends JpaRepository<ProjectMessage, Long> {

    @Query("""
            select message
            from ProjectMessage message
            where message.project.id = :projectId
              and (
                (message.author.id = :currentUserId and message.recipient.id = :otherUserId)
                or
                (message.author.id = :otherUserId and message.recipient.id = :currentUserId)
              )
            order by message.createdAt asc
            """)
    List<ProjectMessage> findConversation(
            @Param("projectId") Long projectId,
            @Param("currentUserId") Long currentUserId,
            @Param("otherUserId") Long otherUserId
    );

    @Modifying
    @Query("delete from ProjectMessage message where message.project.id = :projectId")
    void deleteAllByProjectId(@Param("projectId") Long projectId);

    @Query("""
            select message.attachmentObjectKey
            from ProjectMessage message
            where message.project.id = :projectId
              and message.attachmentObjectKey is not null
            """)
    List<String> findAttachmentObjectKeysByProjectId(@Param("projectId") Long projectId);
}
