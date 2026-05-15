package com.example.omniorderx.repository;

import com.example.omniorderx.model.OrderLineModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderLineRepo extends JpaRepository<OrderLineModel, Long> {
    List<OrderLineModel> findByOrderHeader_OrderId(Long orderId);
}
