package com.atlasstay.hotel.batch;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class OfferBatchScheduler {

    private static final Logger log = LoggerFactory.getLogger(OfferBatchScheduler.class);

    private final JobLauncher jobLauncher;
    private final Job expireOffersJob;
    private final Job offerStatsReportJob;

    public OfferBatchScheduler(
            JobLauncher jobLauncher,
            @Qualifier("expireOffersJob") Job expireOffersJob,
            @Qualifier("offerStatsReportJob") Job offerStatsReportJob) {
        this.jobLauncher = jobLauncher;
        this.expireOffersJob = expireOffersJob;
        this.offerStatsReportJob = offerStatsReportJob;
    }

    @Scheduled(cron = "0 0 1 * * ?")
    public void runDailyExpiration() {
        try {
            var params = new JobParametersBuilder()
                    .addLong("timestamp", System.currentTimeMillis())
                    .toJobParameters();
            jobLauncher.run(expireOffersJob, params);
        } catch (Exception ex) {
            log.error("Scheduled expireOffersJob failed: {}", ex.getMessage());
        }
    }

    @Scheduled(cron = "0 30 1 * * ?")
    public void runDailyReport() {
        try {
            var params = new JobParametersBuilder()
                    .addLong("timestamp", System.currentTimeMillis())
                    .toJobParameters();
            jobLauncher.run(offerStatsReportJob, params);
        } catch (Exception ex) {
            log.error("Scheduled offerStatsReportJob failed: {}", ex.getMessage());
        }
    }
}
