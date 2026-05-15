package com.example.omniorderx.repository;

import com.example.omniorderx.model.NotificationModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationRepo extends JpaRepository<NotificationModel, Long> {
    List<NotificationModel> findByUserId(Long userId);
    List<NotificationModel> findByOrderId(Long orderId);
}
