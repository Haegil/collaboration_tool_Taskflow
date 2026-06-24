package com.example.collaboration.message;

import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.config.S3StorageProperties;
import com.example.collaboration.message.dto.ProjectMessageAttachmentUrlResponse;
import com.example.collaboration.message.dto.ProjectMessageImageUploadRequest;
import com.example.collaboration.message.dto.ProjectMessageImageUploadResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

@Component
public class ProjectMessageImageStorage {

    private static final Logger log = LoggerFactory.getLogger(ProjectMessageImageStorage.class);
    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp"
    );
    private static final Set<String> ALLOWED_CONTENT_TYPES = EXTENSIONS.keySet();

    private final S3Client s3Client;
    private final S3Presigner s3Presigner;
    private final S3StorageProperties properties;

    public ProjectMessageImageStorage(
            S3Client s3Client,
            S3Presigner s3Presigner,
            S3StorageProperties properties
    ) {
        this.s3Client = s3Client;
        this.s3Presigner = s3Presigner;
        this.properties = properties;
    }

    public ProjectMessageImageUploadResponse createUploadUrl(
            Long projectId,
            Long userId,
            ProjectMessageImageUploadRequest request
    ) {
        validateConfigured();
        String contentType = normalizeContentType(request.contentType());
        validateImage(contentType, request.size());
        String objectKey = objectPrefix(projectId, userId)
                + UUID.randomUUID()
                + "."
                + EXTENSIONS.get(contentType);
        PutObjectRequest putObjectRequest = PutObjectRequest.builder()
                .bucket(properties.bucket())
                .key(objectKey)
                .contentType(contentType)
                .build();
        Duration duration = Duration.ofSeconds(properties.uploadUrlExpirationSeconds());
        String uploadUrl = s3Presigner.presignPutObject(PutObjectPresignRequest.builder()
                        .signatureDuration(duration)
                        .putObjectRequest(putObjectRequest)
                        .build())
                .url()
                .toExternalForm();
        return new ProjectMessageImageUploadResponse(
                objectKey,
                uploadUrl,
                contentType,
                Instant.now().plus(duration)
        );
    }

    public void validateUploadedImage(
            Long projectId,
            Long userId,
            String objectKey,
            String contentType,
            long size
    ) {
        validateConfigured();
        if (!objectKey.startsWith(objectPrefix(projectId, userId))) {
            throw new BadRequestException("허용되지 않은 이미지 객체 경로입니다.");
        }
        String normalizedContentType = normalizeContentType(contentType);
        validateImage(normalizedContentType, size);
        try {
            HeadObjectResponse object = s3Client.headObject(HeadObjectRequest.builder()
                    .bucket(properties.bucket())
                    .key(objectKey)
                    .build());
            if (object.contentLength() != size || !normalizedContentType.equals(normalizeContentType(object.contentType()))) {
                throw new BadRequestException("업로드된 이미지 정보가 요청과 일치하지 않습니다.");
            }
        } catch (NoSuchKeyException exception) {
            throw new BadRequestException("업로드된 이미지를 찾을 수 없습니다.");
        } catch (S3Exception exception) {
            if (exception.statusCode() == 404) {
                throw new BadRequestException("업로드된 이미지를 찾을 수 없습니다.");
            }
            throw exception;
        }
    }

    public String createInlineUrl(String objectKey, String fileName) {
        return createDownloadUrl(objectKey, fileName, false).url();
    }

    public ProjectMessageAttachmentUrlResponse createDownloadUrl(
            String objectKey,
            String fileName,
            boolean attachment
    ) {
        validateConfigured();
        Duration duration = Duration.ofSeconds(properties.downloadUrlExpirationSeconds());
        String disposition = (attachment ? "attachment" : "inline") + "; filename=\"" + safeFileName(fileName) + "\"";
        GetObjectRequest request = GetObjectRequest.builder()
                .bucket(properties.bucket())
                .key(objectKey)
                .responseContentDisposition(disposition)
                .build();
        String url = s3Presigner.presignGetObject(GetObjectPresignRequest.builder()
                        .signatureDuration(duration)
                        .getObjectRequest(request)
                        .build())
                .url()
                .toExternalForm();
        return new ProjectMessageAttachmentUrlResponse(url, Instant.now().plus(duration));
    }

    public void deleteAfterCommit(String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        deleteAllAfterCommit(List.of(objectKey));
    }

    public void deleteUploadedObjectQuietly(Long projectId, Long userId, String objectKey) {
        if (objectKey == null || objectKey.isBlank()) {
            return;
        }
        if (!objectKey.startsWith(objectPrefix(projectId, userId))) {
            return;
        }
        deleteQuietly(objectKey);
    }

    public void deleteAllAfterCommit(List<String> objectKeys) {
        List<String> keys = objectKeys.stream().filter(key -> key != null && !key.isBlank()).distinct().toList();
        if (keys.isEmpty()) {
            return;
        }
        Runnable deletion = () -> keys.forEach(this::deleteQuietly);
        if (!TransactionSynchronizationManager.isActualTransactionActive()) {
            deletion.run();
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                deletion.run();
            }
        });
    }

    private void deleteQuietly(String objectKey) {
        try {
            s3Client.deleteObject(DeleteObjectRequest.builder()
                    .bucket(properties.bucket())
                    .key(objectKey)
                    .build());
        } catch (S3Exception exception) {
            log.warn("S3 message image deletion failed for key {}", objectKey, exception);
        }
    }

    private void validateConfigured() {
        if (properties.bucket() == null || properties.bucket().isBlank()) {
            throw new BadRequestException("S3 버킷 설정이 필요합니다.");
        }
    }

    private void validateImage(String contentType, long size) {
        if (!ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BadRequestException("JPEG, PNG, WebP 이미지만 업로드할 수 있습니다.");
        }
        if (size < 1 || size > properties.maxImageSizeBytes()) {
            throw new BadRequestException("이미지 크기는 3MB 이하여야 합니다.");
        }
    }

    private String normalizeContentType(String contentType) {
        return contentType == null ? "" : contentType.trim().toLowerCase(Locale.ROOT);
    }

    private String objectPrefix(Long projectId, Long userId) {
        return "projects/" + projectId + "/messages/" + userId + "/";
    }

    private String safeFileName(String fileName) {
        return fileName.replace("\"", "").replace("\r", "").replace("\n", "");
    }
}
