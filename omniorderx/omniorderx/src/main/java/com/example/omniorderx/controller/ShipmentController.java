package com.example.omniorderx.controller;

import com.example.omniorderx.model.ShipmentModel;
import com.example.omniorderx.service.ShipmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/shipments")
public class ShipmentController {

    @Autowired
    private ShipmentService shipmentService;

    @PostMapping
    public ResponseEntity<ShipmentModel> create(@RequestBody ShipmentModel shipment) {
        return ResponseEntity.ok(shipmentService.create(shipment));
    }

    @GetMapping
    public ResponseEntity<List<ShipmentModel>> getAll() {
        return ResponseEntity.ok(shipmentService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShipmentModel> getById(@PathVariable Long id) {
        return shipmentService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<ShipmentModel>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(shipmentService.getByOrderId(orderId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<ShipmentModel>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(shipmentService.getByStatus(status));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ShipmentModel> update(@PathVariable Long id, @RequestBody ShipmentModel shipment) {
        return ResponseEntity.ok(shipmentService.update(id, shipment));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        shipmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
