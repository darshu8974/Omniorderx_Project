package com.example.omniorderx.service;

import com.example.omniorderx.model.NotificationModel;
import com.example.omniorderx.repository.NotificationRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepo notificationRepo;

    public NotificationModel create(NotificationModel notification) {
        if (notification.getCreatedDate() == null) notification.setCreatedDate(LocalDateTime.now());
        if (notification.getStatus() == null) notification.setStatus("Unread");
        return notificationRepo.save(notification);
    }

    public List<NotificationModel> getAll() {
        return notificationRepo.findAll();
    }

    public Optional<NotificationModel> getById(Long id) {
        return notificationRepo.findById(id);
    }

    public List<NotificationModel> getByUserId(Long userId) {
        return notificationRepo.findByUserId(userId);
    }

    public List<NotificationModel> getByOrderId(Long orderId) {
        return notificationRepo.findByOrderId(orderId);
    }

    public NotificationModel update(Long id, NotificationModel details) {
        NotificationModel n = notificationRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        n.setUserId(details.getUserId());
        n.setOrderId(details.getOrderId());
        n.setMessage(details.getMessage());
        n.setCategory(details.getCategory());
        n.setStatus(details.getStatus());
        return notificationRepo.save(n);
    }

    public void delete(Long id) {
        notificationRepo.deleteById(id);
    }
}
