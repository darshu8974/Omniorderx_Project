package com.example.omniorderx.repository;

import com.example.omniorderx.model.AnalyticsModel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AnalyticsRepository extends JpaRepository<AnalyticsModel, Long> {
}
