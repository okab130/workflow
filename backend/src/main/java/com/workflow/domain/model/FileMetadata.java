package com.workflow.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FileMetadata {
    private String id;
    private String name;
    private String folderId;
    private String ownerId;
    private String ownerName;
    private String contentType;
    private long sizeBytes;
    private String storageUrl;
    private String downloadUrl;
    private String description;
    private String version;
    private Date createdAt;
    private Date updatedAt;
}
