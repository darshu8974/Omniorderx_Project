package com.example.omniorderx.repository;

import com.example.omniorderx.model.TrackingEventModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrackingEventRepository extends JpaRepository<TrackingEventModel, Long> {
    List<TrackingEventModel> findByShipment_ShipmentId(Long shipmentId);
}
