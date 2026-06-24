package com.example.collaboration.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class S3StorageProperties {

    private final String region;
    private final String bucket;
    private final long uploadUrlExpirationSeconds;
    private final long downloadUrlExpirationSeconds;
    private final long maxImageSizeBytes;

    public S3StorageProperties(
            @Value("${app.aws.region}") String region,
            @Value("${app.aws.s3.bucket}") String bucket,
            @Value("${app.aws.s3.upload-url-expiration-seconds}") long uploadUrlExpirationSeconds,
            @Value("${app.aws.s3.download-url-expiration-seconds}") long downloadUrlExpirationSeconds,
            @Value("${app.aws.s3.max-image-size-bytes}") long maxImageSizeBytes
    ) {
        this.region = region;
        this.bucket = bucket;
        this.uploadUrlExpirationSeconds = uploadUrlExpirationSeconds;
        this.downloadUrlExpirationSeconds = downloadUrlExpirationSeconds;
        this.maxImageSizeBytes = maxImageSizeBytes;
    }

    public String region() {
        return region;
    }

    public String bucket() {
        return bucket;
    }

    public long uploadUrlExpirationSeconds() {
        return uploadUrlExpirationSeconds;
    }

    public long downloadUrlExpirationSeconds() {
        return downloadUrlExpirationSeconds;
    }

    public long maxImageSizeBytes() {
        return maxImageSizeBytes;
    }
}
