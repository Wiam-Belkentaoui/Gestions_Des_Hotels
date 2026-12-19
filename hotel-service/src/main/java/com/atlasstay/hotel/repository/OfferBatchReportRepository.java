package com.atlasstay.hotel.repository;

import com.atlasstay.hotel.entity.OfferBatchReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OfferBatchReportRepository extends JpaRepository<OfferBatchReport, Long> {
    List<OfferBatchReport> findAllByOrderByReportDateDesc();
}
