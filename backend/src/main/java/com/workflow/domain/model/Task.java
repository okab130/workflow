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
public class Task {
    private String id;
    private String projectId;
    private String title;
    private String description;
    private String assigneeId;
    private String assigneeName;
    private Date startDate;
    private Date endDate;
    private int progress; // 0-100
    private String status; // not_started, in_progress, completed, on_hold
    private String priority; // low, medium, high, critical
    private List<String> dependencies; // IDs of tasks this task depends on
    private String parentTaskId;
    private int order;
    private String color;
    private Date createdAt;
    private Date updatedAt;
    private String createdBy;
}
