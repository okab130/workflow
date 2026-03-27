package com.workflow.presentation.controller;

import com.workflow.application.service.ApprovalService;
import com.workflow.domain.model.ApprovalRequest;
import com.workflow.infrastructure.report.ExcelReportService;
import com.workflow.infrastructure.report.PdfReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportController {

    private final PdfReportService pdfReportService;
    private final ExcelReportService excelReportService;
    private final ApprovalService approvalService;

    @GetMapping("/pdf/{type}")
    public ResponseEntity<byte[]> downloadPdf(
            @PathVariable String type,
            @RequestParam(required = false) String requesterId,
            @RequestParam(required = false) String approverId,
            @RequestParam(required = false) String status) throws IOException {

        List<ApprovalRequest> approvals = approvalService.getApprovals(requesterId, approverId, status);
        byte[] pdfBytes = pdfReportService.generateApprovalReport(approvals);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + type + "-report.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .contentLength(pdfBytes.length)
                .body(pdfBytes);
    }

    @GetMapping("/excel/{type}")
    public ResponseEntity<byte[]> downloadExcel(
            @PathVariable String type,
            @RequestParam(required = false) String requesterId,
            @RequestParam(required = false) String approverId,
            @RequestParam(required = false) String status) throws IOException {

        List<ApprovalRequest> approvals = approvalService.getApprovals(requesterId, approverId, status);
        byte[] excelBytes = excelReportService.generateApprovalReport(approvals);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + type + "-report.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .contentLength(excelBytes.length)
                .body(excelBytes);
    }
}
