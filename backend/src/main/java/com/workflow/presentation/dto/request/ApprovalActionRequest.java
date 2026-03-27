package com.workflow.presentation.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ApprovalActionRequest {

    @NotBlank(message = "Approver ID is required")
    private String approverId;

    private String comment;
}
