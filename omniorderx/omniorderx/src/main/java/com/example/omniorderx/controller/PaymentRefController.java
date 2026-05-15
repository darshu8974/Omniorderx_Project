package com.example.omniorderx.controller;

import com.example.omniorderx.model.PaymentRef;
import com.example.omniorderx.service.PaymentRefService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentRefController {

    @Autowired
    private PaymentRefService paymentRefService;

    @PostMapping
    public ResponseEntity<PaymentRef> create(@RequestBody PaymentRef paymentRef) {
        return ResponseEntity.ok(paymentRefService.create(paymentRef));
    }

    @GetMapping
    public ResponseEntity<List<PaymentRef>> getAll() {
        return ResponseEntity.ok(paymentRefService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentRef> getById(@PathVariable Long id) {
        return paymentRefService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<PaymentRef>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentRefService.getByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PaymentRef> update(@PathVariable Long id, @RequestBody PaymentRef paymentRef) {
        return ResponseEntity.ok(paymentRefService.update(id, paymentRef));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        paymentRefService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
