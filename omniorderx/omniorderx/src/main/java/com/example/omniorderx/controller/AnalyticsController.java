package com.example.omniorderx.controller;

import com.example.omniorderx.model.AnalyticsModel;
import com.example.omniorderx.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @PostMapping
    public ResponseEntity<AnalyticsModel> create(@RequestBody AnalyticsModel report) {
        return ResponseEntity.ok(analyticsService.create(report));
    }

    @GetMapping
    public ResponseEntity<List<AnalyticsModel>> getAll() {
        return ResponseEntity.ok(analyticsService.getAll());
    }

    @GetMapping("/kpis")
    public ResponseEntity<List<AnalyticsModel>> getKpis() {
        return ResponseEntity.ok(analyticsService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnalyticsModel> getById(@PathVariable Long id) {
        return analyticsService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<AnalyticsModel> update(@PathVariable Long id, @RequestBody AnalyticsModel report) {
        return ResponseEntity.ok(analyticsService.update(id, report));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        analyticsService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
