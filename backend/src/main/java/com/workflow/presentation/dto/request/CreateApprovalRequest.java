package com.workflow.presentation.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class CreateApprovalRequest {

    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Type is required")
    private String type;

    @NotBlank(message = "Requester ID is required")
    private String requesterId;

    private String requesterName;
    private String description;
    private String priority;
    private Map<String, Object> formData;

    @NotEmpty(message = "At least one approval step is required")
    @Valid
    private List<StepRequest> steps;

    @Data
    public static class StepRequest {
        @NotBlank(message = "Approver ID is required")
        private String approverId;

        private String approverName;
    }
}
