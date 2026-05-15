package com.example.omniorderx.controller;

import com.example.omniorderx.model.ReturnRequest;
import com.example.omniorderx.service.ReturnRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/returns")
public class ReturnRequestController {

    @Autowired
    private ReturnRequestService returnRequestService;

    @PostMapping("/initiate")
    public ResponseEntity<ReturnRequest> create(@RequestBody ReturnRequest returnRequest) {
        return ResponseEntity.ok(returnRequestService.create(returnRequest));
    }

    @GetMapping
    public ResponseEntity<List<ReturnRequest>> getAll() {
        return ResponseEntity.ok(returnRequestService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReturnRequest> getById(@PathVariable Long id) {
        return returnRequestService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<ReturnRequest>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(returnRequestService.getByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReturnRequest> update(@PathVariable Long id, @RequestBody ReturnRequest returnRequest) {
        return ResponseEntity.ok(returnRequestService.update(id, returnRequest));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        returnRequestService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
