package com.fogofwar.controller;

import com.fogofwar.dto.AnalysisResponse;
import com.fogofwar.service.AnalysisService;
import com.fogofwar.service.PdfReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analysis")
@RequiredArgsConstructor
public class AnalysisController {
    private final AnalysisService analysisService;
    private final PdfReportService pdfService;

    @GetMapping("/{mapId}")
    public ResponseEntity<AnalysisResponse> analyze(@PathVariable Long mapId) {
        return ResponseEntity.ok(analysisService.analyze(mapId));
    }

    @GetMapping("/{mapId}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable Long mapId) throws Exception {
        AnalysisResponse analysis = analysisService.analyze(mapId);
        byte[] pdf = pdfService.generateReport(analysis);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"fog-report-map-" + mapId + ".pdf\"")
            .contentType(MediaType.APPLICATION_PDF)
            .body(pdf);
    }
}
