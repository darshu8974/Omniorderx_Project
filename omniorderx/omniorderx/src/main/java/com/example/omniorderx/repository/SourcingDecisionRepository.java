package com.example.omniorderx.repository;

import com.example.omniorderx.model.SourcingDecision;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SourcingDecisionRepository extends JpaRepository<SourcingDecision, Long> {
    List<SourcingDecision> findByOrderId(Long orderId);
}
