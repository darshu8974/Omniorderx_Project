package com.example.omniorderx.repository;

import com.example.omniorderx.model.PaymentRef;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PaymentRefRepository extends JpaRepository<PaymentRef, Long> {
    List<PaymentRef> findByOrderId(Long orderId);
}
