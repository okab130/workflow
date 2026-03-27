package com.workflow.infrastructure.repository;

import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.*;
import com.workflow.domain.model.Task;
import com.workflow.domain.repository.TaskRepository;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Repository
public class FirestoreTaskRepository implements TaskRepository {

    private static final String COLLECTION = "tasks";
    private final Firestore firestore;

    public FirestoreTaskRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    @Override
    public List<Task> findAll() {
        try {
            ApiFuture<QuerySnapshot> future = firestore.collection(COLLECTION).get();
            return future.get().getDocuments().stream()
                    .map(this::toTask)
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch tasks", e);
        }
    }

    @Override
    public List<Task> findByProjectId(String projectId) {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION)
                    .whereEqualTo("projectId", projectId)
                    .orderBy("order")
                    .get().get();
            return snapshot.getDocuments().stream()
                    .map(this::toTask)
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch tasks for project: " + projectId, e);
        }
    }

    @Override
    public Optional<Task> findById(String id) {
        try {
            DocumentSnapshot doc = firestore.collection(COLLECTION).document(id).get().get();
            if (doc.exists()) {
                return Optional.of(toTask(doc));
            }
            return Optional.empty();
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch task: " + id, e);
        }
    }

    @Override
    public Task save(Task task) {
        try {
            if (task.getId() == null || task.getId().isBlank()) {
                task.setId(UUID.randomUUID().toString());
            }
            task.setUpdatedAt(new Date());
            if (task.getCreatedAt() == null) {
                task.setCreatedAt(new Date());
            }
            Map<String, Object> data = toMap(task);
            firestore.collection(COLLECTION).document(task.getId()).set(data).get();
            return task;
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to save task", e);
        }
    }

    @Override
    public void deleteById(String id) {
        try {
            firestore.collection(COLLECTION).document(id).delete().get();
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to delete task: " + id, e);
        }
    }

    @SuppressWarnings("unchecked")
    private Task toTask(DocumentSnapshot doc) {
        return Task.builder()
                .id(doc.getId())
                .projectId(doc.getString("projectId"))
                .title(doc.getString("title"))
                .description(doc.getString("description"))
                .assigneeId(doc.getString("assigneeId"))
                .assigneeName(doc.getString("assigneeName"))
                .startDate(doc.getDate("startDate"))
                .endDate(doc.getDate("endDate"))
                .progress(Optional.ofNullable(doc.getLong("progress")).orElse(0L).intValue())
                .status(doc.getString("status"))
                .priority(doc.getString("priority"))
                .dependencies((List<String>) doc.get("dependencies"))
                .parentTaskId(doc.getString("parentTaskId"))
                .order(Optional.ofNullable(doc.getLong("order")).orElse(0L).intValue())
                .color(doc.getString("color"))
                .createdAt(doc.getDate("createdAt"))
                .updatedAt(doc.getDate("updatedAt"))
                .createdBy(doc.getString("createdBy"))
                .build();
    }

    private Map<String, Object> toMap(Task task) {
        Map<String, Object> map = new HashMap<>();
        map.put("projectId", task.getProjectId());
        map.put("title", task.getTitle());
        map.put("description", task.getDescription());
        map.put("assigneeId", task.getAssigneeId());
        map.put("assigneeName", task.getAssigneeName());
        map.put("startDate", task.getStartDate());
        map.put("endDate", task.getEndDate());
        map.put("progress", task.getProgress());
        map.put("status", task.getStatus());
        map.put("priority", task.getPriority());
        map.put("dependencies", task.getDependencies() != null ? task.getDependencies() : List.of());
        map.put("parentTaskId", task.getParentTaskId());
        map.put("order", task.getOrder());
        map.put("color", task.getColor());
        map.put("createdAt", task.getCreatedAt());
        map.put("updatedAt", task.getUpdatedAt());
        map.put("createdBy", task.getCreatedBy());
        return map;
    }
}
