package com.atlasstay.hotel.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "offer_batch_reports")
public class OfferBatchReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime reportDate;

    @Column(nullable = false)
    private long totalOffers;

    @Column(nullable = false)
    private long activeOffers;

    @Column(nullable = false)
    private long expiredOffers;

    @Column(nullable = false)
    private long totalViews;

    @Column(nullable = false)
    private long totalBookings;

    @Column(nullable = false)
    private double conversionRate;

    @Column(length = 500)
    private String summary;

    public OfferBatchReport() {
    }

    public OfferBatchReport(LocalDateTime reportDate, long totalOffers, long activeOffers,
                            long expiredOffers, long totalViews, long totalBookings,
                            double conversionRate, String summary) {
        this.reportDate = reportDate;
        this.totalOffers = totalOffers;
        this.activeOffers = activeOffers;
        this.expiredOffers = expiredOffers;
        this.totalViews = totalViews;
        this.totalBookings = totalBookings;
        this.conversionRate = conversionRate;
        this.summary = summary;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LocalDateTime getReportDate() { return reportDate; }
    public void setReportDate(LocalDateTime reportDate) { this.reportDate = reportDate; }
    public long getTotalOffers() { return totalOffers; }
    public void setTotalOffers(long totalOffers) { this.totalOffers = totalOffers; }
    public long getActiveOffers() { return activeOffers; }
    public void setActiveOffers(long activeOffers) { this.activeOffers = activeOffers; }
    public long getExpiredOffers() { return expiredOffers; }
    public void setExpiredOffers(long expiredOffers) { this.expiredOffers = expiredOffers; }
    public long getTotalViews() { return totalViews; }
    public void setTotalViews(long totalViews) { this.totalViews = totalViews; }
    public long getTotalBookings() { return totalBookings; }
    public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }
    public double getConversionRate() { return conversionRate; }
    public void setConversionRate(double conversionRate) { this.conversionRate = conversionRate; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
}
