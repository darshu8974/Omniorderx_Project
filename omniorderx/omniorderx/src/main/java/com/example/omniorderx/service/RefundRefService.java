package com.example.omniorderx.service;

import com.example.omniorderx.model.RefundRef;
import com.example.omniorderx.repository.RefundRefRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class RefundRefService {

    @Autowired
    private RefundRefRepository refundRefRepository;

    public RefundRef create(RefundRef refundRef) {
        if (refundRef.getRefundDate() == null) refundRef.setRefundDate(LocalDateTime.now());
        if (refundRef.getStatus() == null) refundRef.setStatus("Initiated");
        return refundRefRepository.save(refundRef);
    }

    public List<RefundRef> getAll() {
        return refundRefRepository.findAll();
    }

    public Optional<RefundRef> getById(Long id) {
        return refundRefRepository.findById(id);
    }

    public List<RefundRef> getByReturnId(Long returnId) {
        return refundRefRepository.findByReturnId(returnId);
    }

    public RefundRef update(Long id, RefundRef details) {
        RefundRef r = refundRefRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("RefundRef not found with id: " + id));
        r.setReturnId(details.getReturnId());
        r.setRefundAmount(details.getRefundAmount());
        r.setRefundDate(details.getRefundDate());
        r.setStatus(details.getStatus());
        return refundRefRepository.save(r);
    }

    public void delete(Long id) {
        refundRefRepository.deleteById(id);
    }
}
