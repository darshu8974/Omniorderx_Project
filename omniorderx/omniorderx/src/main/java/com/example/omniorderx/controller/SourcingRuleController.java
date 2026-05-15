package com.example.omniorderx.controller;

import com.example.omniorderx.model.SourcingRule;
import com.example.omniorderx.repository.SourcingRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sourcing/rules")
public class SourcingRuleController {

    @Autowired
    private SourcingRuleRepository sourcingRuleRepository;

    @PostMapping
    public ResponseEntity<SourcingRule> create(@RequestBody SourcingRule rule) {
        return ResponseEntity.ok(sourcingRuleRepository.save(rule));
    }

    @GetMapping
    public ResponseEntity<List<SourcingRule>> getAll() {
        return ResponseEntity.ok(sourcingRuleRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SourcingRule> getById(@PathVariable Long id) {
        return sourcingRuleRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<SourcingRule> update(@PathVariable Long id, @RequestBody SourcingRule details) {
        SourcingRule rule = sourcingRuleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("SourcingRule not found with id: " + id));
        rule.setPriority(details.getPriority());
        rule.setCriteriaJson(details.getCriteriaJson());
        rule.setStrategy(details.getStrategy());
        rule.setStatus(details.getStatus());
        return ResponseEntity.ok(sourcingRuleRepository.save(rule));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        sourcingRuleRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
