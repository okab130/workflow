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
public class User {
    private String id;
    private String displayName;
    private String email;
    private String role; // admin, user, viewer
    private String department;
    private String avatarUrl;
    private Date createdAt;
    private Date updatedAt;
}
