package com.example.omniorderx.controller;

import com.example.omniorderx.model.BusinessRule;
import com.example.omniorderx.repository.BusinessRuleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/business-rules")
public class BusinessRuleController {

    @Autowired
    private BusinessRuleRepository businessRuleRepository;

    @PostMapping
    public ResponseEntity<BusinessRule> create(@RequestBody BusinessRule rule) {
        return ResponseEntity.ok(businessRuleRepository.save(rule));
    }

    @GetMapping
    public ResponseEntity<List<BusinessRule>> getAll() {
        return ResponseEntity.ok(businessRuleRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BusinessRule> getById(@PathVariable Long id) {
        return businessRuleRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<BusinessRule> update(@PathVariable Long id, @RequestBody BusinessRule details) {
        BusinessRule rule = businessRuleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BusinessRule not found with id: " + id));
        rule.setName(details.getName());
        rule.setConfigJson(details.getConfigJson());
        rule.setEffectiveFrom(details.getEffectiveFrom());
        rule.setEffectiveTo(details.getEffectiveTo());
        rule.setStatus(details.getStatus());
        return ResponseEntity.ok(businessRuleRepository.save(rule));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        businessRuleRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
