package com.workflow.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApprovalRequest {
    private String id;
    private String title;
    private String type; // purchase, leave, expense, general
    private String requesterId;
    private String requesterName;
    private String status; // pending, approved, rejected, withdrawn
    private int currentStep;
    private List<ApprovalStep> steps;
    private Map<String, Object> formData;
    private String description;
    private String priority; // low, normal, high, urgent
    private Date createdAt;
    private Date updatedAt;
    private Date completedAt;
}
