package com.example.omniorderx.service;

import com.example.omniorderx.model.ShipmentModel;
import com.example.omniorderx.model.TrackingEventModel;
import com.example.omniorderx.repository.ShipmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ShipmentService {

    @Autowired
    private ShipmentRepository shipmentRepository;

    public ShipmentModel create(ShipmentModel shipment) {
        if (shipment.getShippedDate() == null) shipment.setShippedDate(LocalDateTime.now());
        if (shipment.getStatus() == null) shipment.setStatus("Shipped");

        
        if (shipment.getTrackingEvents() != null) {
            for (TrackingEventModel te : shipment.getTrackingEvents()) {
                te.setShipment(shipment);
                if (te.getEventTime() == null) te.setEventTime(LocalDateTime.now());
            }
        }

        return shipmentRepository.save(shipment);
    }

    public List<ShipmentModel> getAll() {
        return shipmentRepository.findAll();
    }

    public Optional<ShipmentModel> getById(Long id) {
        return shipmentRepository.findById(id);
    }

    public List<ShipmentModel> getByOrderId(Long orderId) {
        return shipmentRepository.findByOrderId(orderId);
    }

    public List<ShipmentModel> getByStatus(String status) {
        return shipmentRepository.findByStatus(status);
    }

    public ShipmentModel update(Long id, ShipmentModel details) {
        ShipmentModel shipment = shipmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Shipment not found with id: " + id));
        shipment.setOrderId(details.getOrderId());
        shipment.setCarrier(details.getCarrier());
        shipment.setTrackingNumber(details.getTrackingNumber());
        shipment.setShippedDate(details.getShippedDate());
        shipment.setDeliveredDate(details.getDeliveredDate());
        shipment.setStatus(details.getStatus());
        return shipmentRepository.save(shipment);
    }

    public void delete(Long id) {
        shipmentRepository.deleteById(id);
    }
}
