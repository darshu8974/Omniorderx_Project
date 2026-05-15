package com.example.omniorderx.repository;

import com.example.omniorderx.model.Cancellation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CancellationRepository extends JpaRepository<Cancellation, Long> {
    List<Cancellation> findByOrderId(Long orderId);
}
