package com.workflow.infrastructure.report;

import com.workflow.domain.model.ApprovalRequest;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.List;

@Service
public class PdfReportService {

    private static final SimpleDateFormat DATE_FORMAT = new SimpleDateFormat("yyyy-MM-dd HH:mm");

    public byte[] generateApprovalReport(List<ApprovalRequest> approvals) throws IOException {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                PDType1Font boldFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
                PDType1Font regularFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

                // Title
                contentStream.beginText();
                contentStream.setFont(boldFont, 18);
                contentStream.newLineAtOffset(50, 780);
                contentStream.showText("Approval Report");
                contentStream.endText();

                // Subtitle / date
                contentStream.beginText();
                contentStream.setFont(regularFont, 10);
                contentStream.newLineAtOffset(50, 760);
                contentStream.showText("Generated: " + DATE_FORMAT.format(new java.util.Date()));
                contentStream.endText();

                // Separator line
                contentStream.moveTo(50, 750);
                contentStream.lineTo(545, 750);
                contentStream.stroke();

                // Table headers
                float y = 730;
                String[] headers = {"ID", "Title", "Type", "Requester", "Status", "Date"};
                float[] colX = {50, 110, 250, 310, 390, 450};
                contentStream.beginText();
                contentStream.setFont(boldFont, 9);
                for (int i = 0; i < headers.length; i++) {
                    contentStream.newLineAtOffset(i == 0 ? colX[0] : colX[i] - colX[i - 1], 0);
                    contentStream.showText(headers[i]);
                }
                contentStream.endText();

                y -= 15;
                contentStream.moveTo(50, y);
                contentStream.lineTo(545, y);
                contentStream.stroke();
                y -= 5;

                // Data rows
                for (ApprovalRequest req : approvals) {
                    if (y < 60) {
                        // Start a new page if needed
                        contentStream.close();
                        PDPage newPage = new PDPage(PDRectangle.A4);
                        document.addPage(newPage);
                        // Note: for a production system, handle multi-page via separate content streams
                        break;
                    }
                    y -= 15;
                    String[] row = {
                            truncate(req.getId(), 8),
                            truncate(req.getTitle(), 20),
                            truncate(req.getType(), 8),
                            truncate(req.getRequesterName(), 10),
                            req.getStatus(),
                            req.getCreatedAt() != null ? DATE_FORMAT.format(req.getCreatedAt()) : ""
                    };
                    contentStream.beginText();
                    contentStream.setFont(regularFont, 8);
                    contentStream.newLineAtOffset(colX[0], y);
                    for (int i = 0; i < row.length; i++) {
                        if (i > 0) {
                            contentStream.newLineAtOffset(colX[i] - colX[i - 1], 0);
                        }
                        contentStream.showText(row[i] != null ? row[i] : "");
                    }
                    contentStream.endText();
                }

                // Footer
                contentStream.moveTo(50, 50);
                contentStream.lineTo(545, 50);
                contentStream.stroke();
                contentStream.beginText();
                contentStream.setFont(regularFont, 8);
                contentStream.newLineAtOffset(50, 38);
                contentStream.showText("Total records: " + approvals.size());
                contentStream.endText();
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        }
    }

    private String truncate(String value, int maxLen) {
        if (value == null) return "";
        return value.length() > maxLen ? value.substring(0, maxLen - 1) + "…" : value;
    }
}
