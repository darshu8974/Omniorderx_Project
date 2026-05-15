package com.example.omniorderx.repository;

import com.example.omniorderx.model.OrderHeaderModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderHeaderRepo extends JpaRepository<OrderHeaderModel, Long> {
    List<OrderHeaderModel> findByCustomerId(Long customerId);
    List<OrderHeaderModel> findByStatus(String status);
}
