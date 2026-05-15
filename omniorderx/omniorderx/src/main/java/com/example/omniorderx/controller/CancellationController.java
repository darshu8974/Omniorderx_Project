package com.example.omniorderx.controller;

import com.example.omniorderx.model.Cancellation;
import com.example.omniorderx.service.CancellationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cancellations")
public class CancellationController {

    @Autowired
    private CancellationService cancellationService;

    @PostMapping
    public ResponseEntity<Cancellation> create(@RequestBody Cancellation cancellation) {
        return ResponseEntity.ok(cancellationService.create(cancellation));
    }

    @GetMapping
    public ResponseEntity<List<Cancellation>> getAll() {
        return ResponseEntity.ok(cancellationService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Cancellation> getById(@PathVariable Long id) {
        return cancellationService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<Cancellation>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(cancellationService.getByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Cancellation> update(@PathVariable Long id, @RequestBody Cancellation cancellation) {
        return ResponseEntity.ok(cancellationService.update(id, cancellation));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        cancellationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
