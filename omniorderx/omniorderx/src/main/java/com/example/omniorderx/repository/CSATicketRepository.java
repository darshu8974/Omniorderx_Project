package com.example.omniorderx.repository;

import com.example.omniorderx.model.CSATicket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CSATicketRepository extends JpaRepository<CSATicket, Long> {
    List<CSATicket> findByOrderId(Long orderId);
    List<CSATicket> findByStatus(String status);
}
