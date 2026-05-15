package com.example.omniorderx.controller;

import com.example.omniorderx.model.TrackingEventModel;
import com.example.omniorderx.service.TrackingEventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tracking-events")
public class TrackingEventController {

    @Autowired
    private TrackingEventService trackingEventService;

    @PostMapping("/shipment/{shipmentId}")
    public ResponseEntity<TrackingEventModel> create(@PathVariable Long shipmentId, @RequestBody TrackingEventModel event) {
        return ResponseEntity.ok(trackingEventService.create(shipmentId, event));
    }

    @GetMapping
    public ResponseEntity<List<TrackingEventModel>> getAll() {
        return ResponseEntity.ok(trackingEventService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrackingEventModel> getById(@PathVariable Long id) {
        return trackingEventService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/shipment/{shipmentId}")
    public ResponseEntity<List<TrackingEventModel>> getByShipmentId(@PathVariable Long shipmentId) {
        return ResponseEntity.ok(trackingEventService.getByShipmentId(shipmentId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrackingEventModel> update(@PathVariable Long id, @RequestBody TrackingEventModel event) {
        return ResponseEntity.ok(trackingEventService.update(id, event));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        trackingEventService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
