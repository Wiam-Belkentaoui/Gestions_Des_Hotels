package com.atlasstay.hotel;

import com.atlasstay.hotel.dto.HotelRequest;
import com.atlasstay.hotel.dto.OfferRequest;
import com.atlasstay.hotel.entity.OfferStatus;
import com.atlasstay.hotel.repository.OfferBatchReportRepository;
import com.atlasstay.hotel.repository.OfferRepository;
import com.atlasstay.hotel.service.HotelService;
import com.atlasstay.hotel.service.OfferEventPublisher;
import com.atlasstay.hotel.service.OfferService;
import org.junit.jupiter.api.Test;
import org.springframework.batch.core.BatchStatus;
import org.springframework.batch.core.Job;
import org.springframework.batch.core.JobExecution;
import org.springframework.batch.core.JobParametersBuilder;
import org.springframework.batch.core.launch.JobLauncher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class HotelServiceApplicationTests {

    @MockBean
    private OfferEventPublisher offerEventPublisher;

    @Autowired
    private HotelService hotelService;

    @Autowired
    private OfferService offerService;

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private OfferBatchReportRepository reportRepository;

    @Autowired
    private JobLauncher jobLauncher;

    @Autowired
    @Qualifier("expireOffersJob")
    private Job expireOffersJob;

    @Autowired
    @Qualifier("offerStatsReportJob")
    private Job offerStatsReportJob;

    @Test
    void hotelCrudSearchAndSpringBatchJobs() throws Exception {
        var hotel = hotelService.createHotel(new HotelRequest(
                "Riad Test Marrakech",
                "Marrakech",
                "Marrakech-Safi",
                "Médina, Marrakech",
                "Superbe riad de test",
                5,
                new BigDecimal("1500.00"),
                10,
                10,
                null,
                "Piscine, Wi-Fi"
        ), 2L);

        var found = hotelService.searchHotels("Marrakech", null, 4, null, new BigDecimal("2000.00"), 1);
        assertFalse(found.isEmpty());

        var expiredOffer = offerService.createOffer(hotel.id(), new OfferRequest(
                "Ancienne promo",
                "Déjà expirée",
                new BigDecimal("1500.00"),
                new BigDecimal("990.00"),
                LocalDate.now().minusDays(20),
                LocalDate.now().minusDays(2),
                OfferStatus.ACTIVE
        ), 2L);

        offerService.incrementViews(expiredOffer.id());
        assertEquals(1L, offerService.getOfferById(expiredOffer.id()).viewsCount());

        JobExecution expireExec = jobLauncher.run(expireOffersJob,
                new JobParametersBuilder().addLong("ts", System.currentTimeMillis()).toJobParameters());
        assertEquals(BatchStatus.COMPLETED, expireExec.getStatus());

        var updatedOffer = offerRepository.findById(expiredOffer.id()).orElseThrow();
        assertEquals(OfferStatus.EXPIRED, updatedOffer.getStatus());

        JobExecution reportExec = jobLauncher.run(offerStatsReportJob,
                new JobParametersBuilder().addLong("ts", System.currentTimeMillis() + 1).toJobParameters());
        assertEquals(BatchStatus.COMPLETED, reportExec.getStatus());
        assertFalse(reportRepository.findAll().isEmpty());
    }
}
