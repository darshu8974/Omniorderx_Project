package com.example.omniorderx.service;

import com.example.omniorderx.model.FulfillModel;
import com.example.omniorderx.repository.FulfillRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FulfillService {

    @Autowired
    private FulfillRepository fulfillRepository;

    public FulfillModel create(FulfillModel task) {
        if (task.getStatus() == null) task.setStatus("Pending");
        return fulfillRepository.save(task);
    }

    public List<FulfillModel> getAll() {
        return fulfillRepository.findAll();
    }

    public Optional<FulfillModel> getById(Long id) {
        return fulfillRepository.findById(id);
    }

    public List<FulfillModel> getByOrderId(Long orderId) {
        return fulfillRepository.findByOrderId(orderId);
    }

    public List<FulfillModel> getByLocationId(Long locationId) {
        return fulfillRepository.findByLocationId(locationId);
    }

    public List<FulfillModel> getByStatus(String status) {
        return fulfillRepository.findByStatus(status);
    }

    public FulfillModel update(Long id, FulfillModel details) {
        FulfillModel task = fulfillRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("FulfillmentTask not found with id: " + id));
        task.setOrderId(details.getOrderId());
        task.setLineId(details.getLineId());
        task.setLocationId(details.getLocationId());
        task.setTaskType(details.getTaskType());
        task.setAssignedTo(details.getAssignedTo());
        task.setStatus(details.getStatus());
        return fulfillRepository.save(task);
    }

    public void delete(Long id) {
        fulfillRepository.deleteById(id);
    }
}
