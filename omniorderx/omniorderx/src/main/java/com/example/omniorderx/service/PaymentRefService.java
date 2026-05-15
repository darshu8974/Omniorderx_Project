package com.example.omniorderx.service;

import com.example.omniorderx.model.PaymentRef;
import com.example.omniorderx.repository.PaymentRefRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PaymentRefService {

    @Autowired
    private PaymentRefRepository paymentRefRepository;

    public PaymentRef create(PaymentRef paymentRef) {
        if (paymentRef.getStatus() == null) paymentRef.setStatus("Pending");
        return paymentRefRepository.save(paymentRef);
    }

    public List<PaymentRef> getAll() {
        return paymentRefRepository.findAll();
    }

    public Optional<PaymentRef> getById(Long id) {
        return paymentRefRepository.findById(id);
    }

    public List<PaymentRef> getByOrderId(Long orderId) {
        return paymentRefRepository.findByOrderId(orderId);
    }

    public PaymentRef update(Long id, PaymentRef details) {
        PaymentRef p = paymentRefRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PaymentRef not found with id: " + id));
        p.setOrderId(details.getOrderId());
        p.setAmount(details.getAmount());
        p.setMode(details.getMode());
        p.setAuthCode(details.getAuthCode());
        p.setStatus(details.getStatus());
        return paymentRefRepository.save(p);
    }

    public void delete(Long id) {
        paymentRefRepository.deleteById(id);
    }
}
