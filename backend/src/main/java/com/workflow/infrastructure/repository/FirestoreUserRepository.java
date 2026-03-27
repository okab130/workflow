package com.workflow.infrastructure.repository;

import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.*;
import com.workflow.domain.model.User;
import com.workflow.domain.repository.UserRepository;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Repository
public class FirestoreUserRepository implements UserRepository {

    private static final String COLLECTION = "users";
    private final Firestore firestore;

    public FirestoreUserRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    @Override
    public List<User> findAll() {
        try {
            ApiFuture<QuerySnapshot> future = firestore.collection(COLLECTION).get();
            return future.get().getDocuments().stream()
                    .map(this::toUser)
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch users", e);
        }
    }

    @Override
    public Optional<User> findById(String id) {
        try {
            DocumentSnapshot doc = firestore.collection(COLLECTION).document(id).get().get();
            if (doc.exists()) {
                return Optional.of(toUser(doc));
            }
            return Optional.empty();
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch user: " + id, e);
        }
    }

    @Override
    public Optional<User> findByEmail(String email) {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION)
                    .whereEqualTo("email", email)
                    .limit(1)
                    .get().get();
            if (snapshot.isEmpty()) {
                return Optional.empty();
            }
            return Optional.of(toUser(snapshot.getDocuments().get(0)));
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch user by email", e);
        }
    }

    @Override
    public User save(User user) {
        try {
            if (user.getId() == null || user.getId().isBlank()) {
                user.setId(UUID.randomUUID().toString());
            }
            user.setUpdatedAt(new Date());
            if (user.getCreatedAt() == null) {
                user.setCreatedAt(new Date());
            }
            Map<String, Object> data = toMap(user);
            firestore.collection(COLLECTION).document(user.getId()).set(data).get();
            return user;
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to save user", e);
        }
    }

    @Override
    public void deleteById(String id) {
        try {
            firestore.collection(COLLECTION).document(id).delete().get();
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to delete user: " + id, e);
        }
    }

    private User toUser(DocumentSnapshot doc) {
        return User.builder()
                .id(doc.getId())
                .displayName(doc.getString("displayName"))
                .email(doc.getString("email"))
                .role(doc.getString("role"))
                .department(doc.getString("department"))
                .avatarUrl(doc.getString("avatarUrl"))
                .createdAt(doc.getDate("createdAt"))
                .updatedAt(doc.getDate("updatedAt"))
                .build();
    }

    private Map<String, Object> toMap(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("displayName", user.getDisplayName());
        map.put("email", user.getEmail());
        map.put("role", user.getRole());
        map.put("department", user.getDepartment());
        map.put("avatarUrl", user.getAvatarUrl());
        map.put("createdAt", user.getCreatedAt());
        map.put("updatedAt", user.getUpdatedAt());
        return map;
    }
}
