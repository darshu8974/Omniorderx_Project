package com.example.omniorderx.controller;

import com.example.omniorderx.model.RefundRef;
import com.example.omniorderx.service.RefundRefService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/refunds")
public class RefundRefController {

    @Autowired
    private RefundRefService refundRefService;

    @PostMapping
    public ResponseEntity<RefundRef> create(@RequestBody RefundRef refundRef) {
        return ResponseEntity.ok(refundRefService.create(refundRef));
    }

    @GetMapping
    public ResponseEntity<List<RefundRef>> getAll() {
        return ResponseEntity.ok(refundRefService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RefundRef> getById(@PathVariable Long id) {
        return refundRefService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/return/{returnId}")
    public ResponseEntity<List<RefundRef>> getByReturnId(@PathVariable Long returnId) {
        return ResponseEntity.ok(refundRefService.getByReturnId(returnId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RefundRef> update(@PathVariable Long id, @RequestBody RefundRef refundRef) {
        return ResponseEntity.ok(refundRefService.update(id, refundRef));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        refundRefService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
