package com.workflow.presentation.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class CreateUserRequest {

    @NotBlank(message = "Display name is required")
    private String displayName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    private String email;

    private String password;

    @Pattern(regexp = "^(admin|user|viewer)$", message = "Role must be admin, user, or viewer")
    private String role;

    private String department;
    private String avatarUrl;
}
