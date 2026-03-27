package com.workflow.presentation.dto.request;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class UpdateUserRequest {

    private String displayName;

    @Pattern(regexp = "^(admin|user|viewer)$", message = "Role must be admin, user, or viewer")
    private String role;

    private String department;
    private String avatarUrl;
}
