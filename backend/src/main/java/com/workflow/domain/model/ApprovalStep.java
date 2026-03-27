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
public class ApprovalStep {
    private int stepNumber;
    private String approverId;
    private String approverName;
    private String status; // pending, approved, rejected, skipped
    private String comment;
    private Date actionAt;
}
