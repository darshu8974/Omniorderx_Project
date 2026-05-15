package com.example.omniorderx.repository;

import com.example.omniorderx.model.ShipmentModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShipmentRepository extends JpaRepository<ShipmentModel, Long> {
    List<ShipmentModel> findByOrderId(Long orderId);
    List<ShipmentModel> findByStatus(String status);
}
