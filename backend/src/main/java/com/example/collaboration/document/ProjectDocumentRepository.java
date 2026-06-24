package com.example.collaboration.document;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface ProjectDocumentRepository extends JpaRepository<ProjectDocument, Long> {

    @Query("""
            select document
            from ProjectDocument document
            where document.project.id = :projectId
            order by case when document.parent is null then 0 else 1 end,
                     document.parent.id asc,
                     document.type asc,
                     document.sortOrder asc,
                     document.pinned desc,
                     document.updatedAt desc
            """)
    List<ProjectDocument> findAllByProjectIdInTreeOrder(Long projectId);

    int countByProjectIdAndParent_Id(Long projectId, Long parentId);

    int countByProjectIdAndParentIsNull(Long projectId);

    boolean existsByParent_Id(Long parentId);

    @Modifying
    @Query("delete from ProjectDocument document where document.project.id = :projectId")
    void deleteAllByProjectId(Long projectId);
}
