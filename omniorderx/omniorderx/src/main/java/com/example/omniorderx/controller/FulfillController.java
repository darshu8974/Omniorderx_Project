package com.example.omniorderx.controller;

import com.example.omniorderx.model.FulfillModel;
import com.example.omniorderx.service.FulfillService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/fulfillment/tasks")
public class FulfillController {

    @Autowired
    private FulfillService fulfillService;

    @PostMapping
    public ResponseEntity<FulfillModel> create(@RequestBody FulfillModel task) {
        return ResponseEntity.ok(fulfillService.create(task));
    }

    @GetMapping
    public ResponseEntity<List<FulfillModel>> getAll() {
        return ResponseEntity.ok(fulfillService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FulfillModel> getById(@PathVariable Long id) {
        return fulfillService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<FulfillModel>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(fulfillService.getByOrderId(orderId));
    }

    @GetMapping("/location/{locationId}")
    public ResponseEntity<List<FulfillModel>> getByLocationId(@PathVariable Long locationId) {
        return ResponseEntity.ok(fulfillService.getByLocationId(locationId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<FulfillModel>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(fulfillService.getByStatus(status));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FulfillModel> update(@PathVariable Long id, @RequestBody FulfillModel task) {
        return ResponseEntity.ok(fulfillService.update(id, task));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        fulfillService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
