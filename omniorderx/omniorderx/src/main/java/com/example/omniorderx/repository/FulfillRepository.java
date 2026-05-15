package com.example.omniorderx.repository;

import com.example.omniorderx.model.FulfillModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FulfillRepository extends JpaRepository<FulfillModel, Long> {
    List<FulfillModel> findByOrderId(Long orderId);
    List<FulfillModel> findByLocationId(Long locationId);
    List<FulfillModel> findByStatus(String status);
}
