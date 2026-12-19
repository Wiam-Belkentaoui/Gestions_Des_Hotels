package com.atlasstay.hotel.controller;

import com.atlasstay.hotel.entity.OfferBatchReport;
import com.atlasstay.hotel.repository.OfferBatchReportRepository;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobExecution;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hotels/batch")
public class BatchController {

    private final JobLauncher jobLauncher;
    private final Job expireOffersJob;
    private final Job offerStatsReportJob;
    private final OfferBatchReportRepository reportRepository;

    public BatchController(
            JobLauncher jobLauncher,
            @Qualifier("expireOffersJob") Job expireOffersJob,
            @Qualifier("offerStatsReportJob") Job offerStatsReportJob,
            OfferBatchReportRepository reportRepository) {
        this.jobLauncher = jobLauncher;
        this.expireOffersJob = expireOffersJob;
        this.offerStatsReportJob = offerStatsReportJob;
        this.reportRepository = reportRepository;
    }

    @PostMapping("/expire-offers")
    public ResponseEntity<Map<String, Object>> runExpireOffersJob() throws Exception {
        var params = new JobParametersBuilder()
                .addLong("timestamp", System.currentTimeMillis())
                .toJobParameters();
        JobExecution execution = jobLauncher.run(expireOffersJob, params);
        long updated = execution.getStepExecutions().stream()
                .mapToLong(se -> se.getWriteCount())
                .sum();
        return ResponseEntity.ok(Map.of(
                "job", "expireOffersJob",
                "status", execution.getStatus().toString(),
                "expiredCount", updated
        ));
    }

    @PostMapping("/generate-report")
    public ResponseEntity<Map<String, Object>> runGenerateReportJob() throws Exception {
        var params = new JobParametersBuilder()
                .addLong("timestamp", System.currentTimeMillis())
                .toJobParameters();
        JobExecution execution = jobLauncher.run(offerStatsReportJob, params);
        List<OfferBatchReport> reports = reportRepository.findAllByOrderByReportDateDesc();
        return ResponseEntity.ok(Map.of(
                "job", "offerStatsReportJob",
                "status", execution.getStatus().toString(),
                "latestReport", reports.isEmpty() ? Map.of() : reports.get(0)
        ));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<OfferBatchReport>> getReports() {
        return ResponseEntity.ok(reportRepository.findAllByOrderByReportDateDesc());
    }
}
