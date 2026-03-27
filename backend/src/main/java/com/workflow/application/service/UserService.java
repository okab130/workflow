package com.workflow.application.service;

import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.auth.FirebaseAuthException;
import com.google.firebase.auth.UserRecord;
import com.workflow.domain.model.User;
import com.workflow.domain.repository.UserRepository;
import com.workflow.presentation.dto.request.CreateUserRequest;
import com.workflow.presentation.dto.request.UpdateUserRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<User> getUsers() {
        return userRepository.findAll();
    }

    public User getUserById(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + id));
    }

    public User createUser(CreateUserRequest req) {
        // Create Firebase Auth user
        UserRecord.CreateRequest createRequest = new UserRecord.CreateRequest()
                .setEmail(req.getEmail())
                .setDisplayName(req.getDisplayName())
                .setPassword(req.getPassword() != null ? req.getPassword() : generateTempPassword());

        UserRecord userRecord;
        try {
            userRecord = FirebaseAuth.getInstance().createUser(createRequest);
            // Set custom claims for role
            if (req.getRole() != null) {
                FirebaseAuth.getInstance().setCustomUserClaims(userRecord.getUid(),
                        java.util.Map.of("role", req.getRole()));
            }
        } catch (FirebaseAuthException e) {
            throw new RuntimeException("Failed to create Firebase Auth user: " + e.getMessage(), e);
        }

        User user = User.builder()
                .id(userRecord.getUid())
                .displayName(req.getDisplayName())
                .email(req.getEmail())
                .role(req.getRole() != null ? req.getRole() : "user")
                .department(req.getDepartment())
                .avatarUrl(req.getAvatarUrl())
                .createdAt(new Date())
                .updatedAt(new Date())
                .build();

        return userRepository.save(user);
    }

    public User updateUser(String id, UpdateUserRequest req) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + id));

        if (req.getDisplayName() != null) existing.setDisplayName(req.getDisplayName());
        if (req.getRole() != null) existing.setRole(req.getRole());
        if (req.getDepartment() != null) existing.setDepartment(req.getDepartment());
        if (req.getAvatarUrl() != null) existing.setAvatarUrl(req.getAvatarUrl());
        existing.setUpdatedAt(new Date());

        // Update Firebase Auth display name if changed
        if (req.getDisplayName() != null) {
            try {
                UserRecord.UpdateRequest updateRequest = new UserRecord.UpdateRequest(id)
                        .setDisplayName(req.getDisplayName());
                FirebaseAuth.getInstance().updateUser(updateRequest);
            } catch (FirebaseAuthException e) {
                throw new RuntimeException("Failed to update Firebase Auth user: " + e.getMessage(), e);
            }
        }

        // Update custom claims if role changed
        if (req.getRole() != null) {
            try {
                FirebaseAuth.getInstance().setCustomUserClaims(id,
                        java.util.Map.of("role", req.getRole()));
            } catch (FirebaseAuthException e) {
                throw new RuntimeException("Failed to update user claims: " + e.getMessage(), e);
            }
        }

        return userRepository.save(existing);
    }

    public void deleteUser(String id) {
        userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("User not found: " + id));

        // Delete from Firebase Auth
        try {
            FirebaseAuth.getInstance().deleteUser(id);
        } catch (FirebaseAuthException e) {
            throw new RuntimeException("Failed to delete Firebase Auth user: " + e.getMessage(), e);
        }

        userRepository.deleteById(id);
    }

    private String generateTempPassword() {
        return "Temp@" + System.currentTimeMillis();
    }
}
