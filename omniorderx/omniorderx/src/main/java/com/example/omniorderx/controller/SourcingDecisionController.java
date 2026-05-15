package com.example.omniorderx.controller;

import com.example.omniorderx.model.SourcingDecision;
import com.example.omniorderx.repository.SourcingDecisionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/v1/sourcing/decisions")
public class SourcingDecisionController {

    @Autowired
    private SourcingDecisionRepository sourcingDecisionRepository;

    @PostMapping
    public ResponseEntity<SourcingDecision> create(@RequestBody SourcingDecision decision) {
        if (decision.getDecisionDate() == null) decision.setDecisionDate(LocalDateTime.now());
        return ResponseEntity.ok(sourcingDecisionRepository.save(decision));
    }

    @GetMapping
    public ResponseEntity<List<SourcingDecision>> getAll() {
        return ResponseEntity.ok(sourcingDecisionRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SourcingDecision> getById(@PathVariable Long id) {
        return sourcingDecisionRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<SourcingDecision>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(sourcingDecisionRepository.findByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SourcingDecision> update(@PathVariable Long id, @RequestBody SourcingDecision details) {
        SourcingDecision decision = sourcingDecisionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("SourcingDecision not found with id: " + id));
        decision.setOrderId(details.getOrderId());
        decision.setLineId(details.getLineId());
        decision.setSelectedLocationId(details.getSelectedLocationId());
        decision.setDecisionDate(details.getDecisionDate());
        return ResponseEntity.ok(sourcingDecisionRepository.save(decision));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        sourcingDecisionRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
