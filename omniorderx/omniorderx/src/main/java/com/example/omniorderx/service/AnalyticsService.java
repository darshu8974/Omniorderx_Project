package com.example.omniorderx.service;

import com.example.omniorderx.model.AnalyticsModel;
import com.example.omniorderx.repository.AnalyticsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AnalyticsService {

    @Autowired
    private AnalyticsRepository analyticsRepository;

    public AnalyticsModel create(AnalyticsModel report) {
        if (report.getGeneratedDate() == null) report.setGeneratedDate(LocalDateTime.now());
        return analyticsRepository.save(report);
    }

    public List<AnalyticsModel> getAll() {
        return analyticsRepository.findAll();
    }

    public Optional<AnalyticsModel> getById(Long id) {
        return analyticsRepository.findById(id);
    }

    public AnalyticsModel update(Long id, AnalyticsModel details) {
        AnalyticsModel report = analyticsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found with id: " + id));
        report.setScope(details.getScope());
        report.setMetrics(details.getMetrics());
        report.setGeneratedDate(details.getGeneratedDate());
        return analyticsRepository.save(report);
    }

    public void delete(Long id) {
        analyticsRepository.deleteById(id);
    }
}
