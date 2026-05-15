package com.example.omniorderx.repository;

import com.example.omniorderx.model.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByOrderId(Long orderId);
    List<Reservation> findByStatus(String status);
}
