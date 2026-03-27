package com.workflow.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FolderNode {
    private String id;
    private String name;
    private String parentId;
    private String ownerId;
    private List<String> childIds;
    private String type; // folder, root
    private boolean shared;
    private List<String> sharedWith;
    private Date createdAt;
    private Date updatedAt;
}
