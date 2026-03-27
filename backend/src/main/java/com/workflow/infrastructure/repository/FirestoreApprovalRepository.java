package com.workflow.infrastructure.repository;

import com.google.api.core.ApiFuture;
import com.google.cloud.firestore.*;
import com.workflow.domain.model.ApprovalRequest;
import com.workflow.domain.model.ApprovalStep;
import com.workflow.domain.repository.ApprovalRepository;
import org.springframework.stereotype.Repository;

import java.util.*;
import java.util.concurrent.ExecutionException;
import java.util.stream.Collectors;

@Repository
public class FirestoreApprovalRepository implements ApprovalRepository {

    private static final String COLLECTION = "approvals";
    private final Firestore firestore;

    public FirestoreApprovalRepository(Firestore firestore) {
        this.firestore = firestore;
    }

    @Override
    public List<ApprovalRequest> findAll() {
        try {
            ApiFuture<QuerySnapshot> future = firestore.collection(COLLECTION)
                    .orderBy("createdAt", Query.Direction.DESCENDING)
                    .get();
            return future.get().getDocuments().stream()
                    .map(this::toApproval)
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch approvals", e);
        }
    }

    @Override
    public List<ApprovalRequest> findByRequesterId(String requesterId) {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION)
                    .whereEqualTo("requesterId", requesterId)
                    .orderBy("createdAt", Query.Direction.DESCENDING)
                    .get().get();
            return snapshot.getDocuments().stream()
                    .map(this::toApproval)
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch approvals by requester", e);
        }
    }

    @Override
    public List<ApprovalRequest> findByApproverIdAndStatus(String approverId, String status) {
        try {
            // Fetch all and filter in-memory (Firestore has limited support for array-contains + status)
            QuerySnapshot snapshot = firestore.collection(COLLECTION).get().get();
            return snapshot.getDocuments().stream()
                    .map(this::toApproval)
                    .filter(a -> a.getSteps() != null && a.getSteps().stream()
                            .anyMatch(s -> approverId.equals(s.getApproverId())))
                    .filter(a -> status == null || status.equals(a.getStatus()))
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch approvals by approver", e);
        }
    }

    @Override
    public List<ApprovalRequest> findByStatus(String status) {
        try {
            QuerySnapshot snapshot = firestore.collection(COLLECTION)
                    .whereEqualTo("status", status)
                    .orderBy("createdAt", Query.Direction.DESCENDING)
                    .get().get();
            return snapshot.getDocuments().stream()
                    .map(this::toApproval)
                    .collect(Collectors.toList());
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch approvals by status", e);
        }
    }

    @Override
    public Optional<ApprovalRequest> findById(String id) {
        try {
            DocumentSnapshot doc = firestore.collection(COLLECTION).document(id).get().get();
            if (doc.exists()) {
                return Optional.of(toApproval(doc));
            }
            return Optional.empty();
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to fetch approval: " + id, e);
        }
    }

    @Override
    public ApprovalRequest save(ApprovalRequest approval) {
        try {
            if (approval.getId() == null || approval.getId().isBlank()) {
                approval.setId(UUID.randomUUID().toString());
            }
            approval.setUpdatedAt(new Date());
            if (approval.getCreatedAt() == null) {
                approval.setCreatedAt(new Date());
            }
            Map<String, Object> data = toMap(approval);
            firestore.collection(COLLECTION).document(approval.getId()).set(data).get();
            return approval;
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to save approval", e);
        }
    }

    @Override
    public void deleteById(String id) {
        try {
            firestore.collection(COLLECTION).document(id).delete().get();
        } catch (InterruptedException | ExecutionException e) {
            Thread.currentThread().interrupt();
            throw new RuntimeException("Failed to delete approval: " + id, e);
        }
    }

    @SuppressWarnings("unchecked")
    private ApprovalRequest toApproval(DocumentSnapshot doc) {
        List<Map<String, Object>> stepsData = (List<Map<String, Object>>) doc.get("steps");
        List<ApprovalStep> steps = new ArrayList<>();
        if (stepsData != null) {
            for (Map<String, Object> stepMap : stepsData) {
                ApprovalStep step = ApprovalStep.builder()
                        .stepNumber(((Number) stepMap.getOrDefault("stepNumber", 0)).intValue())
                        .approverId((String) stepMap.get("approverId"))
                        .approverName((String) stepMap.get("approverName"))
                        .status((String) stepMap.get("status"))
                        .comment((String) stepMap.get("comment"))
                        .actionAt(stepMap.get("actionAt") instanceof Date ? (Date) stepMap.get("actionAt") : null)
                        .build();
                steps.add(step);
            }
        }
        return ApprovalRequest.builder()
                .id(doc.getId())
                .title(doc.getString("title"))
                .type(doc.getString("type"))
                .requesterId(doc.getString("requesterId"))
                .requesterName(doc.getString("requesterName"))
                .status(doc.getString("status"))
                .currentStep(Optional.ofNullable(doc.getLong("currentStep")).orElse(0L).intValue())
                .steps(steps)
                .formData((Map<String, Object>) doc.get("formData"))
                .description(doc.getString("description"))
                .priority(doc.getString("priority"))
                .createdAt(doc.getDate("createdAt"))
                .updatedAt(doc.getDate("updatedAt"))
                .completedAt(doc.getDate("completedAt"))
                .build();
    }

    private Map<String, Object> toMap(ApprovalRequest approval) {
        Map<String, Object> map = new HashMap<>();
        map.put("title", approval.getTitle());
        map.put("type", approval.getType());
        map.put("requesterId", approval.getRequesterId());
        map.put("requesterName", approval.getRequesterName());
        map.put("status", approval.getStatus());
        map.put("currentStep", approval.getCurrentStep());
        map.put("description", approval.getDescription());
        map.put("priority", approval.getPriority());
        map.put("formData", approval.getFormData() != null ? approval.getFormData() : Map.of());
        map.put("createdAt", approval.getCreatedAt());
        map.put("updatedAt", approval.getUpdatedAt());
        map.put("completedAt", approval.getCompletedAt());

        if (approval.getSteps() != null) {
            List<Map<String, Object>> stepsData = approval.getSteps().stream().map(step -> {
                Map<String, Object> stepMap = new HashMap<>();
                stepMap.put("stepNumber", step.getStepNumber());
                stepMap.put("approverId", step.getApproverId());
                stepMap.put("approverName", step.getApproverName());
                stepMap.put("status", step.getStatus());
                stepMap.put("comment", step.getComment());
                stepMap.put("actionAt", step.getActionAt());
                return stepMap;
            }).collect(Collectors.toList());
            map.put("steps", stepsData);
        }
        return map;
    }
}
