package com.example.omniorderx.service;

import com.example.omniorderx.model.ReturnRequest;
import com.example.omniorderx.repository.ReturnRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ReturnRequestService {

    @Autowired
    private ReturnRequestRepository returnRequestRepository;

    public ReturnRequest create(ReturnRequest returnRequest) {
        if (returnRequest.getRequestedDate() == null) returnRequest.setRequestedDate(LocalDateTime.now());
        if (returnRequest.getStatus() == null) returnRequest.setStatus("Pending");
        return returnRequestRepository.save(returnRequest);
    }

    public List<ReturnRequest> getAll() {
        return returnRequestRepository.findAll();
    }

    public Optional<ReturnRequest> getById(Long id) {
        return returnRequestRepository.findById(id);
    }

    public List<ReturnRequest> getByOrderId(Long orderId) {
        return returnRequestRepository.findByOrderId(orderId);
    }

    public ReturnRequest update(Long id, ReturnRequest details) {
        ReturnRequest r = returnRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("ReturnRequest not found with id: " + id));
        r.setOrderId(details.getOrderId());
        r.setLineId(details.getLineId());
        r.setReason(details.getReason());
        r.setStatus(details.getStatus());
        return returnRequestRepository.save(r);
    }

    public void delete(Long id) {
        returnRequestRepository.deleteById(id);
    }
}
