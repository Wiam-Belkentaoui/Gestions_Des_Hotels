package com.atlasstay.hotel.batch;

import com.atlasstay.hotel.entity.Offer;
import com.atlasstay.hotel.entity.OfferBatchReport;
import com.atlasstay.hotel.entity.OfferStatus;
import com.atlasstay.hotel.repository.OfferBatchReportRepository;
import com.atlasstay.hotel.repository.OfferRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.item.ItemProcessor;
import org.springframework.batch.item.ItemReader;
import org.springframework.batch.item.ItemWriter;
import org.springframework.batch.item.support.ListItemReader;
import org.springframework.batch.repeat.RepeatStatus;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class OfferBatchConfig {

    private static final Logger log = LoggerFactory.getLogger(OfferBatchConfig.class);

    @Bean
    @StepScope
    public ItemReader<Offer> expiredOfferReader(OfferRepository offerRepository) {
        List<Offer> expired = offerRepository.findByStatusAndExpirationDateBefore(
                OfferStatus.ACTIVE, LocalDate.now());
        log.info("[Batch] Found {} active offer(s) past expiration date {}", expired.size(), LocalDate.now());
        return new ListItemReader<>(expired);
    }

    @Bean
    public ItemProcessor<Offer, Offer> expiredOfferProcessor() {
        return offer -> {
            offer.setStatus(OfferStatus.EXPIRED);
            log.info("[Batch] Expiring offer id={} ('{}', expired on {})",
                    offer.getId(), offer.getTitle(), offer.getExpirationDate());
            return offer;
        };
    }

    @Bean
    public ItemWriter<Offer> expiredOfferWriter(OfferRepository offerRepository) {
        return chunk -> offerRepository.saveAll(chunk.getItems());
    }

    @Bean
    public Step expireOffersStep(JobRepository jobRepository,
                                 PlatformTransactionManager transactionManager,
                                 ItemReader<Offer> expiredOfferReader,
                                 ItemProcessor<Offer, Offer> expiredOfferProcessor,
                                 ItemWriter<Offer> expiredOfferWriter) {
        return new StepBuilder("expireOffersStep", jobRepository)
                .<Offer, Offer>chunk(10, transactionManager)
                .reader(expiredOfferReader)
                .processor(expiredOfferProcessor)
                .writer(expiredOfferWriter)
                .build();
    }

    @Bean
    public Job expireOffersJob(JobRepository jobRepository, Step expireOffersStep) {
        return new JobBuilder("expireOffersJob", jobRepository)
                .start(expireOffersStep)
                .build();
    }

    @Bean
    public Step generateReportStep(JobRepository jobRepository,
                                   PlatformTransactionManager transactionManager,
                                   OfferRepository offerRepository,
                                   OfferBatchReportRepository reportRepository) {
        return new StepBuilder("generateReportStep", jobRepository)
                .tasklet((contribution, chunkContext) -> {
                    List<Offer> allOffers = offerRepository.findAll();
                    long total = allOffers.size();
                    long active = allOffers.stream().filter(o -> o.getStatus() == OfferStatus.ACTIVE).count();
                    long expired = allOffers.stream().filter(o -> o.getStatus() == OfferStatus.EXPIRED).count();
                    long views = allOffers.stream().mapToLong(Offer::getViewsCount).sum();
                    long bookings = allOffers.stream().mapToLong(Offer::getBookingsCount).sum();
                    double conv = views > 0 ? Math.round((bookings * 10000.0) / views) / 100.0 : 0.0;

                    String summary = String.format(
                            "Rapport automatique : %d offres (%d actives, %d expirées), %d vues, %d réservations (%.2f%% conversion).",
                            total, active, expired, views, bookings, conv);

                    OfferBatchReport report = new OfferBatchReport(
                            LocalDateTime.now(), total, active, expired, views, bookings, conv, summary);
                    reportRepository.save(report);
                    log.info("[Batch] {}", summary);
                    return RepeatStatus.FINISHED;
                }, transactionManager)
                .build();
    }

    @Bean
    public Job offerStatsReportJob(JobRepository jobRepository, Step generateReportStep) {
        return new JobBuilder("offerStatsReportJob", jobRepository)
                .start(generateReportStep)
                .build();
    }
}
