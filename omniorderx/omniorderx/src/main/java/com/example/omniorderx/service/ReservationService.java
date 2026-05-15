package com.example.omniorderx.service;

import com.example.omniorderx.model.Reservation;
import com.example.omniorderx.repository.ReservationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    public Reservation create(Reservation reservation) {
        if (reservation.getReservedDate() == null) reservation.setReservedDate(LocalDateTime.now());
        if (reservation.getStatus() == null) reservation.setStatus("Active");
        return reservationRepository.save(reservation);
    }

    public List<Reservation> getAll() {
        return reservationRepository.findAll();
    }

    public Optional<Reservation> getById(Long id) {
        return reservationRepository.findById(id);
    }

    public List<Reservation> getByOrderId(Long orderId) {
        return reservationRepository.findByOrderId(orderId);
    }

    public List<Reservation> getByStatus(String status) {
        return reservationRepository.findByStatus(status);
    }

    public Reservation update(Long id, Reservation details) {
        Reservation r = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found with id: " + id));
        r.setOrderId(details.getOrderId());
        r.setLineId(details.getLineId());
        r.setSku(details.getSku());
        r.setLocationId(details.getLocationId());
        r.setQuantity(details.getQuantity());
        r.setStatus(details.getStatus());
        return reservationRepository.save(r);
    }

    public void delete(Long id) {
        reservationRepository.deleteById(id);
    }
}
