package com.workflow.presentation.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

import java.util.Date;
import java.util.List;

@Data
public class UpdateTaskRequest {

    private String title;
    private String description;
    private String assigneeId;
    private String assigneeName;
    private Date startDate;
    private Date endDate;

    @Min(value = 0, message = "Progress cannot be less than 0")
    @Max(value = 100, message = "Progress cannot exceed 100")
    private Integer progress;

    private String status;
    private String priority;
    private List<String> dependencies;
    private String color;
}
