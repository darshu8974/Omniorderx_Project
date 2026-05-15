package com.example.omniorderx.controller;

import com.example.omniorderx.model.FulfillEventModel;
import com.example.omniorderx.service.FulfillEventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fulfillment/events")
public class FulfillEventController {

    @Autowired
    private FulfillEventService fulfillEventService;

    @PostMapping
    public ResponseEntity<FulfillEventModel> create(@RequestBody FulfillEventModel event) {
        return ResponseEntity.ok(fulfillEventService.create(event));
    }

    @GetMapping
    public ResponseEntity<List<FulfillEventModel>> getAll() {
        return ResponseEntity.ok(fulfillEventService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FulfillEventModel> getById(@PathVariable Long id) {
        return fulfillEventService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<FulfillEventModel>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(fulfillEventService.getByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FulfillEventModel> update(@PathVariable Long id, @RequestBody FulfillEventModel event) {
        return ResponseEntity.ok(fulfillEventService.update(id, event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        fulfillEventService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
