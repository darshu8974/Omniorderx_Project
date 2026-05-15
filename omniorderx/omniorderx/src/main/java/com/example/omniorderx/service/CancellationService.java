package com.example.omniorderx.service;

import com.example.omniorderx.model.Cancellation;
import com.example.omniorderx.repository.CancellationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class CancellationService {

    @Autowired
    private CancellationRepository cancellationRepository;

    public Cancellation create(Cancellation cancellation) {
        if (cancellation.getCancelDate() == null) cancellation.setCancelDate(LocalDate.now());
        if (cancellation.getStatus() == null) cancellation.setStatus("Approved");
        return cancellationRepository.save(cancellation);
    }

    public List<Cancellation> getAll() {
        return cancellationRepository.findAll();
    }

    public Optional<Cancellation> getById(Long id) {
        return cancellationRepository.findById(id);
    }

    public List<Cancellation> getByOrderId(Long orderId) {
        return cancellationRepository.findByOrderId(orderId);
    }

    public Cancellation update(Long id, Cancellation details) {
        Cancellation c = cancellationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Cancellation not found with id: " + id));
        c.setOrderId(details.getOrderId());
        c.setLineId(details.getLineId());
        c.setReason(details.getReason());
        c.setStatus(details.getStatus());
        return cancellationRepository.save(c);
    }

    public void delete(Long id) {
        cancellationRepository.deleteById(id);
    }
}
