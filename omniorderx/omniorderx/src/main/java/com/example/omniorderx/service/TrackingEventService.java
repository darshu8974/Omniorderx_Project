package com.example.omniorderx.service;

import com.example.omniorderx.model.TrackingEventModel;
import com.example.omniorderx.model.ShipmentModel;
import com.example.omniorderx.repository.TrackingEventRepository;
import com.example.omniorderx.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class TrackingEventService {

    @Autowired
    private TrackingEventRepository trackingEventRepository;

    @Autowired
    private ShipmentRepository shipmentRepository;

    public TrackingEventModel create(Long shipmentId, TrackingEventModel event) {
        ShipmentModel shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new RuntimeException("Shipment not found with id: " + shipmentId));
        event.setShipment(shipment);
        if (event.getEventTime() == null) event.setEventTime(LocalDateTime.now());
        return trackingEventRepository.save(event);
    }

    public List<TrackingEventModel> getAll() {
        return trackingEventRepository.findAll();
    }

    public Optional<TrackingEventModel> getById(Long id) {
        return trackingEventRepository.findById(id);
    }

    public List<TrackingEventModel> getByShipmentId(Long shipmentId) {
        return trackingEventRepository.findByShipment_ShipmentId(shipmentId);
    }

    public TrackingEventModel update(Long id, TrackingEventModel details) {
        TrackingEventModel event = trackingEventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("TrackingEvent not found with id: " + id));
        event.setEventType(details.getEventType());
        event.setEventTime(details.getEventTime());
        event.setLocation(details.getLocation());
        event.setRemarks(details.getRemarks());
        return trackingEventRepository.save(event);
    }

    public void delete(Long id) {
        trackingEventRepository.deleteById(id);
    }
}
