package com.example.omniorderx.repository;

import com.example.omniorderx.model.FulfillEventModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FulfillEventRepository extends JpaRepository<FulfillEventModel, Long> {
    List<FulfillEventModel> findByOrderId(Long orderId);
}
