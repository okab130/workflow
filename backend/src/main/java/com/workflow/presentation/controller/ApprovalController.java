package com.workflow.presentation.controller;

import com.workflow.application.service.ApprovalService;
import com.workflow.domain.model.ApprovalRequest;
import com.workflow.presentation.dto.request.ApprovalActionRequest;
import com.workflow.presentation.dto.request.CreateApprovalRequest;
import com.workflow.presentation.dto.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/approvals")
@RequiredArgsConstructor
public class ApprovalController {

    private final ApprovalService approvalService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ApprovalRequest>>> getApprovals(
            @RequestParam(required = false) String requesterId,
            @RequestParam(required = false) String approverId,
            @RequestParam(required = false) String status) {
        List<ApprovalRequest> approvals = approvalService.getApprovals(requesterId, approverId, status);
        return ResponseEntity.ok(ApiResponse.success(approvals));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ApprovalRequest>> getApproval(@PathVariable String id) {
        ApprovalRequest approval = approvalService.getApprovalById(id);
        return ResponseEntity.ok(ApiResponse.success(approval));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ApprovalRequest>> createApproval(
            @Valid @RequestBody CreateApprovalRequest req,
            Authentication auth) {
        // If requesterId not explicitly provided, use authenticated user
        if ((req.getRequesterId() == null || req.getRequesterId().isBlank()) && auth != null) {
            req.setRequesterId((String) auth.getPrincipal());
        }
        ApprovalRequest approval = approvalService.createApproval(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(approval, "Approval request submitted"));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<ApprovalRequest>> approveStep(
            @PathVariable String id,
            @Valid @RequestBody ApprovalActionRequest req) {
        ApprovalRequest approval = approvalService.approveStep(id, req.getApproverId(), req.getComment());
        return ResponseEntity.ok(ApiResponse.success(approval, "Step approved"));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<ApprovalRequest>> rejectApproval(
            @PathVariable String id,
            @Valid @RequestBody ApprovalActionRequest req) {
        ApprovalRequest approval = approvalService.rejectApproval(id, req.getApproverId(), req.getComment());
        return ResponseEntity.ok(ApiResponse.success(approval, "Approval rejected"));
    }

    @PostMapping("/{id}/withdraw")
    public ResponseEntity<ApiResponse<ApprovalRequest>> withdrawApproval(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        String requesterId = body.getOrDefault("requesterId",
                auth != null ? (String) auth.getPrincipal() : null);
        if (requesterId == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Requester ID is required"));
        }
        ApprovalRequest approval = approvalService.withdrawApproval(id, requesterId);
        return ResponseEntity.ok(ApiResponse.success(approval, "Approval request withdrawn"));
    }
}
