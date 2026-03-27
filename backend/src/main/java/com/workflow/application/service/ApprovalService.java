package com.workflow.application.service;

import com.workflow.domain.model.ApprovalRequest;
import com.workflow.domain.model.ApprovalStep;
import com.workflow.domain.repository.ApprovalRepository;
import com.workflow.presentation.dto.request.CreateApprovalRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApprovalService {

    private final ApprovalRepository approvalRepository;

    public List<ApprovalRequest> getApprovals(String requesterId, String approverId, String status) {
        if (requesterId != null && !requesterId.isBlank()) {
            List<ApprovalRequest> result = approvalRepository.findByRequesterId(requesterId);
            if (status != null && !status.isBlank()) {
                result = result.stream()
                        .filter(a -> status.equals(a.getStatus()))
                        .collect(Collectors.toList());
            }
            return result;
        }
        if (approverId != null && !approverId.isBlank()) {
            return approvalRepository.findByApproverIdAndStatus(approverId, status);
        }
        if (status != null && !status.isBlank()) {
            return approvalRepository.findByStatus(status);
        }
        return approvalRepository.findAll();
    }

    public ApprovalRequest getApprovalById(String id) {
        return approvalRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Approval not found: " + id));
    }

    public ApprovalRequest createApproval(CreateApprovalRequest req) {
        if (req.getSteps() == null || req.getSteps().isEmpty()) {
            throw new IllegalArgumentException("Approval must have at least one step");
        }

        List<ApprovalStep> steps = new ArrayList<>();
        for (int i = 0; i < req.getSteps().size(); i++) {
            CreateApprovalRequest.StepRequest stepReq = req.getSteps().get(i);
            ApprovalStep step = ApprovalStep.builder()
                    .stepNumber(i + 1)
                    .approverId(stepReq.getApproverId())
                    .approverName(stepReq.getApproverName())
                    .status(i == 0 ? "pending" : "waiting")
                    .build();
            steps.add(step);
        }

        ApprovalRequest approval = ApprovalRequest.builder()
                .title(req.getTitle())
                .type(req.getType())
                .requesterId(req.getRequesterId())
                .requesterName(req.getRequesterName())
                .status("pending")
                .currentStep(1)
                .steps(steps)
                .formData(req.getFormData())
                .description(req.getDescription())
                .priority(req.getPriority() != null ? req.getPriority() : "normal")
                .createdAt(new Date())
                .updatedAt(new Date())
                .build();

        return approvalRepository.save(approval);
    }

    public ApprovalRequest approveStep(String id, String approverId, String comment) {
        ApprovalRequest approval = approvalRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Approval not found: " + id));

        if (!"pending".equals(approval.getStatus())) {
            throw new IllegalStateException("Approval is not in pending state: " + approval.getStatus());
        }

        ApprovalStep currentStep = findCurrentStep(approval);
        if (currentStep == null || !approverId.equals(currentStep.getApproverId())) {
            throw new SecurityException("User is not the approver for the current step");
        }

        currentStep.setStatus("approved");
        currentStep.setComment(comment);
        currentStep.setActionAt(new Date());

        // Check if there are more steps
        int nextStepNumber = approval.getCurrentStep() + 1;
        Optional<ApprovalStep> nextStep = approval.getSteps().stream()
                .filter(s -> s.getStepNumber() == nextStepNumber)
                .findFirst();

        if (nextStep.isPresent()) {
            nextStep.get().setStatus("pending");
            approval.setCurrentStep(nextStepNumber);
        } else {
            // All steps approved
            approval.setStatus("approved");
            approval.setCompletedAt(new Date());
        }

        approval.setUpdatedAt(new Date());
        return approvalRepository.save(approval);
    }

    public ApprovalRequest rejectApproval(String id, String approverId, String comment) {
        ApprovalRequest approval = approvalRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Approval not found: " + id));

        if (!"pending".equals(approval.getStatus())) {
            throw new IllegalStateException("Approval is not in pending state: " + approval.getStatus());
        }

        ApprovalStep currentStep = findCurrentStep(approval);
        if (currentStep == null || !approverId.equals(currentStep.getApproverId())) {
            throw new SecurityException("User is not the approver for the current step");
        }

        currentStep.setStatus("rejected");
        currentStep.setComment(comment);
        currentStep.setActionAt(new Date());

        approval.setStatus("rejected");
        approval.setCompletedAt(new Date());
        approval.setUpdatedAt(new Date());

        return approvalRepository.save(approval);
    }

    public ApprovalRequest withdrawApproval(String id, String requesterId) {
        ApprovalRequest approval = approvalRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Approval not found: " + id));

        if (!requesterId.equals(approval.getRequesterId())) {
            throw new SecurityException("Only the requester can withdraw an approval");
        }

        if ("approved".equals(approval.getStatus()) || "rejected".equals(approval.getStatus())) {
            throw new IllegalStateException("Cannot withdraw a completed approval");
        }

        approval.setStatus("withdrawn");
        approval.setCompletedAt(new Date());
        approval.setUpdatedAt(new Date());

        return approvalRepository.save(approval);
    }

    private ApprovalStep findCurrentStep(ApprovalRequest approval) {
        return approval.getSteps().stream()
                .filter(s -> s.getStepNumber() == approval.getCurrentStep())
                .findFirst()
                .orElse(null);
    }
}
