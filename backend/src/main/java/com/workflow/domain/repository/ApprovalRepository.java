package com.workflow.domain.repository;

import com.workflow.domain.model.ApprovalRequest;

import java.util.List;
import java.util.Optional;

public interface ApprovalRepository {
    List<ApprovalRequest> findAll();
    List<ApprovalRequest> findByRequesterId(String requesterId);
    List<ApprovalRequest> findByApproverIdAndStatus(String approverId, String status);
    List<ApprovalRequest> findByStatus(String status);
    Optional<ApprovalRequest> findById(String id);
    ApprovalRequest save(ApprovalRequest approval);
    void deleteById(String id);
}
