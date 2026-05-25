package com.fogofwar.service;

import com.fogofwar.dto.AnalysisResponse;
import com.itextpdf.kernel.colors.*;
import com.itextpdf.kernel.pdf.*;
import com.itextpdf.kernel.pdf.canvas.draw.SolidLine;
import com.itextpdf.layout.*;
import com.itextpdf.layout.borders.SolidBorder;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.io.ByteArrayOutputStream;

@Service
@RequiredArgsConstructor
public class PdfReportService {

    private static final Color NAVY      = new DeviceRgb(0x1e, 0x3a, 0x5f);
    private static final Color DARK_NAVY = new DeviceRgb(0x0f, 0x17, 0x2a);
    private static final Color CREAM     = new DeviceRgb(0xf5, 0xf0, 0xe8);
    private static final Color GREEN     = new DeviceRgb(0x10, 0xb9, 0x81);
    private static final Color AMBER     = new DeviceRgb(0xf5, 0x9e, 0x0b);
    private static final Color FOG       = new DeviceRgb(0x94, 0xa3, 0xb8);
    private static final Color RED       = new DeviceRgb(0xdc, 0x26, 0x26);
    private static final Color TEXT_SEC  = new DeviceRgb(0x6b, 0x6b, 0x6b);

    private static final com.itextpdf.layout.borders.Border NO_BORDER =
        com.itextpdf.layout.borders.Border.NO_BORDER;

    public byte[] generateReport(AnalysisResponse analysis) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdf = new PdfDocument(writer);
        Document doc = new Document(pdf);
        doc.setMargins(50, 50, 50, 50);

        // Header
        doc.add(new Paragraph("FOG OF WAR")
            .setFontSize(10).setFontColor(NAVY).setCharacterSpacing(3).setMarginBottom(4));
        doc.add(new Paragraph("Class Knowledge Report")
            .setFontSize(28).setFontColor(DARK_NAVY).setBold().setMarginBottom(4));
        doc.add(new Paragraph(
            safe(analysis.getMapTitle()) + " · " + safe(analysis.getSubject()) + " · " + safe(analysis.getGrade()))
            .setFontSize(14).setFontColor(TEXT_SEC).setMarginBottom(8));
        doc.add(new Paragraph(analysis.getTotalSubmissions() + " students submitted")
            .setFontSize(11).setFontColor(TEXT_SEC).setMarginBottom(20));
        doc.add(new LineSeparator(new SolidLine(1f)).setMarginBottom(24));

        // Summary stats
        doc.add(new Paragraph("Class Summary")
            .setFontSize(16).setBold().setFontColor(NAVY).setMarginBottom(12));
        Table stats = new Table(UnitValue.createPercentArray(new float[]{1,1,1,1})).useAllAvailableWidth();
        addStat(stats, String.valueOf(analysis.getTotalSubmissions()), "Students Mapped", NAVY);
        addStat(stats, String.valueOf(analysis.getSummary().getCriticalGaps()), "Critical Gaps", RED);
        addStat(stats, String.valueOf(analysis.getSummary().getShakyNodes()), "To Revisit", AMBER);
        addStat(stats, String.valueOf(analysis.getSummary().getReadyNodes()), "Ready to Advance", GREEN);
        doc.add(stats.setMarginBottom(28));

        // Concept breakdown
        doc.add(new LineSeparator(new SolidLine(0.5f)).setMarginBottom(16));
        doc.add(new Paragraph("Concept-by-Concept Breakdown")
            .setFontSize(16).setBold().setFontColor(NAVY).setMarginBottom(16));

        for (AnalysisResponse.NodeAnalysis node : analysis.getNodeAnalyses()) {
            String name = node.getLabel() + (node.getSubLabel() != null && !node.getSubLabel().isEmpty()
                ? " " + node.getSubLabel() : "");
            Color domColor = "green".equals(node.getDominantColor()) ? GREEN
                           : "amber".equals(node.getDominantColor()) ? AMBER : FOG;

            Table row = new Table(UnitValue.createPercentArray(new float[]{3, 6, 1})).useAllAvailableWidth();
            row.addCell(new Cell().add(new Paragraph(name).setFontSize(12).setBold())
                .setBorder(NO_BORDER).setPadding(4));

            // Bar
            Cell barCell = new Cell().setBorder(NO_BORDER).setPadding(4);
            Table bar = new Table(UnitValue.createPercentArray(new float[]{
                Math.max(node.getGreenPct(), 1), Math.max(node.getAmberPct(), 1), Math.max(node.getFogPct(), 1)
            })).useAllAvailableWidth().setHeight(18);
            bar.addCell(new Cell().setBackgroundColor(GREEN).setBorder(NO_BORDER)
                .add(new Paragraph(node.getGreenPct() + "%").setFontSize(8).setFontColor(ColorConstants.WHITE)));
            bar.addCell(new Cell().setBackgroundColor(AMBER).setBorder(NO_BORDER)
                .add(new Paragraph(node.getAmberPct() + "%").setFontSize(8).setFontColor(ColorConstants.WHITE)));
            bar.addCell(new Cell().setBackgroundColor(FOG).setBorder(NO_BORDER)
                .add(new Paragraph(node.getFogPct() + "%").setFontSize(8).setFontColor(ColorConstants.WHITE)));
            barCell.add(bar);
            row.addCell(barCell);

            row.addCell(new Cell().add(new Paragraph(node.getGreenPct() + "%")
                .setFontSize(14).setBold().setFontColor(domColor))
                .setBorder(NO_BORDER).setTextAlignment(TextAlignment.RIGHT).setPadding(4));
            doc.add(row.setMarginBottom(8));
        }

        // Legend
        doc.add(new LineSeparator(new SolidLine(0.5f)).setMarginTop(8).setMarginBottom(12));
        Table legend = new Table(UnitValue.createPercentArray(new float[]{1,1,1})).useAllAvailableWidth();
        addLegend(legend, "Green = Understood (50%+)", GREEN);
        addLegend(legend, "Amber = Shaky (30-49%)", AMBER);
        addLegend(legend, "Gray = Fog Zone (<30%)", FOG);
        doc.add(legend.setMarginBottom(28));

        // Alerts
        if (analysis.getAlerts() != null && !analysis.getAlerts().isEmpty()) {
            doc.add(new LineSeparator(new SolidLine(0.5f)).setMarginBottom(16));
            doc.add(new Paragraph("What to Do Tomorrow")
                .setFontSize(16).setBold().setFontColor(NAVY).setMarginBottom(16));

            for (AnalysisResponse.AlertItem alert : analysis.getAlerts()) {
                Color bc = "critical".equals(alert.getType()) ? RED
                         : "shaky".equals(alert.getType()) ? AMBER : GREEN;
                Table card = new Table(1).useAllAvailableWidth()
                    .setBorderLeft(new SolidBorder(bc, 4)).setMarginBottom(16);
                Cell cc = new Cell().setPadding(16).setBorder(NO_BORDER).setBackgroundColor(CREAM);
                cc.add(new Paragraph(safe(alert.getBadge())).setFontSize(9).setBold().setFontColor(bc).setCharacterSpacing(1));
                cc.add(new Paragraph(safe(alert.getConcept())).setFontSize(14).setBold().setFontColor(DARK_NAVY).setMarginBottom(4));
                cc.add(new Paragraph(safe(alert.getStats())).setFontSize(10).setFontColor(TEXT_SEC).setMarginBottom(6));
                cc.add(new Paragraph(safe(alert.getRecommendation())).setFontSize(12).setItalic().setFontColor(NAVY).setMarginBottom(4));
                cc.add(new Paragraph(safe(alert.getAction())).setFontSize(11).setFontColor(TEXT_SEC));
                if (alert.getMeta() != null && !alert.getMeta().isEmpty())
                    cc.add(new Paragraph(alert.getMeta()).setFontSize(9).setFontColor(FOG).setMarginTop(4));
                card.addCell(cc);
                doc.add(card);
            }
        }

        // Footer
        doc.add(new LineSeparator(new SolidLine(0.5f)).setMarginTop(16).setMarginBottom(12));
        doc.add(new Paragraph("Fog of War · Anonymous by design · No grades · Generated automatically")
            .setFontSize(9).setFontColor(FOG).setTextAlignment(TextAlignment.CENTER));

        doc.close();
        return baos.toByteArray();
    }

    private String safe(String s) { return s != null ? s : ""; }

    private void addStat(Table t, String num, String label, Color color) {
        Cell c = new Cell().setBorder(NO_BORDER).setPadding(8).setTextAlignment(TextAlignment.CENTER);
        c.add(new Paragraph(num).setFontSize(36).setBold().setFontColor(color).setMarginBottom(4));
        c.add(new Paragraph(label).setFontSize(10).setFontColor(TEXT_SEC));
        t.addCell(c);
    }

    private void addLegend(Table t, String text, Color color) {
        t.addCell(new Cell().setBorder(NO_BORDER).setPadding(4)
            .add(new Paragraph(text).setFontSize(10).setFontColor(color)));
    }
}
