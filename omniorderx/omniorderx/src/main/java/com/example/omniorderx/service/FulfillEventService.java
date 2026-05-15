package com.example.omniorderx.service;

import com.example.omniorderx.model.FulfillEventModel;
import com.example.omniorderx.repository.FulfillEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class FulfillEventService {

    @Autowired
    private FulfillEventRepository fulfillEventRepository;

    public FulfillEventModel create(FulfillEventModel event) {
        if (event.getEventTime() == null) event.setEventTime(LocalDateTime.now());
        return fulfillEventRepository.save(event);
    }

    public List<FulfillEventModel> getAll() {
        return fulfillEventRepository.findAll();
    }

    public Optional<FulfillEventModel> getById(Long id) {
        return fulfillEventRepository.findById(id);
    }

    public List<FulfillEventModel> getByOrderId(Long orderId) {
        return fulfillEventRepository.findByOrderId(orderId);
    }

    public FulfillEventModel update(Long id, FulfillEventModel details) {
        FulfillEventModel event = fulfillEventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("FulfillmentEvent not found with id: " + id));
        event.setOrderId(details.getOrderId());
        event.setEventType(details.getEventType());
        event.setEventTime(details.getEventTime());
        event.setNotes(details.getNotes());
        return fulfillEventRepository.save(event);
    }

    public void delete(Long id) {
        fulfillEventRepository.deleteById(id);
    }
}
