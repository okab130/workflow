package com.workflow.infrastructure.report;

import com.workflow.domain.model.ApprovalRequest;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFFont;
import org.apache.poi.xssf.usermodel.XSSFSheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.List;

@Service
public class ExcelReportService {

    private static final SimpleDateFormat DATE_FORMAT = new SimpleDateFormat("yyyy-MM-dd HH:mm");

    public byte[] generateApprovalReport(List<ApprovalRequest> approvals) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            XSSFSheet sheet = workbook.createSheet("承認申請一覧");

            // Header style
            CellStyle headerStyle = workbook.createCellStyle();
            XSSFFont headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setAlignment(HorizontalAlignment.CENTER);
            headerStyle.setBorderBottom(BorderStyle.THIN);
            headerStyle.setBorderTop(BorderStyle.THIN);
            headerStyle.setBorderLeft(BorderStyle.THIN);
            headerStyle.setBorderRight(BorderStyle.THIN);

            // Alternating row styles
            CellStyle evenRowStyle = workbook.createCellStyle();
            evenRowStyle.setFillForegroundColor(IndexedColors.LIGHT_CORNFLOWER_BLUE.getIndex());
            evenRowStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            evenRowStyle.setBorderBottom(BorderStyle.THIN);
            evenRowStyle.setBorderLeft(BorderStyle.THIN);
            evenRowStyle.setBorderRight(BorderStyle.THIN);

            CellStyle oddRowStyle = workbook.createCellStyle();
            oddRowStyle.setBorderBottom(BorderStyle.THIN);
            oddRowStyle.setBorderLeft(BorderStyle.THIN);
            oddRowStyle.setBorderRight(BorderStyle.THIN);

            // Header row
            Row headerRow = sheet.createRow(0);
            headerRow.setHeightInPoints(20);
            String[] headers = {"申請ID", "タイトル", "申請種別", "申請者", "ステータス", "優先度", "申請日", "完了日"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            // Data rows
            int rowNum = 1;
            for (ApprovalRequest req : approvals) {
                Row row = sheet.createRow(rowNum);
                CellStyle rowStyle = rowNum % 2 == 0 ? evenRowStyle : oddRowStyle;

                createCell(row, 0, req.getId(), rowStyle);
                createCell(row, 1, req.getTitle(), rowStyle);
                createCell(row, 2, req.getType(), rowStyle);
                createCell(row, 3, req.getRequesterName(), rowStyle);
                createCell(row, 4, req.getStatus(), rowStyle);
                createCell(row, 5, req.getPriority(), rowStyle);
                createCell(row, 6, req.getCreatedAt() != null ? DATE_FORMAT.format(req.getCreatedAt()) : "", rowStyle);
                createCell(row, 7, req.getCompletedAt() != null ? DATE_FORMAT.format(req.getCompletedAt()) : "", rowStyle);
                rowNum++;
            }

            // Auto-size columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            // Summary row
            Row summaryRow = sheet.createRow(rowNum + 1);
            CellStyle summaryStyle = workbook.createCellStyle();
            XSSFFont summaryFont = workbook.createFont();
            summaryFont.setBold(true);
            summaryStyle.setFont(summaryFont);
            Cell summaryLabel = summaryRow.createCell(0);
            summaryLabel.setCellValue("合計件数:");
            summaryLabel.setCellStyle(summaryStyle);
            Cell summaryValue = summaryRow.createCell(1);
            summaryValue.setCellValue(approvals.size());
            summaryValue.setCellStyle(summaryStyle);

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            workbook.write(baos);
            return baos.toByteArray();
        }
    }

    private void createCell(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value != null ? value : "");
        cell.setCellStyle(style);
    }
}
