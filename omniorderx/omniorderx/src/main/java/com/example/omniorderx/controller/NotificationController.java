package com.example.omniorderx.controller;

import com.example.omniorderx.model.NotificationModel;
import com.example.omniorderx.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @PostMapping
    public ResponseEntity<NotificationModel> create(@RequestBody NotificationModel notification) {
        return ResponseEntity.ok(notificationService.create(notification));
    }

    @GetMapping
    public ResponseEntity<List<NotificationModel>> getAll() {
        return ResponseEntity.ok(notificationService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NotificationModel> getById(@PathVariable Long id) {
        return notificationService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<NotificationModel>> getByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(notificationService.getByUserId(userId));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<NotificationModel>> getByOrderId(@PathVariable Long orderId) {
        return ResponseEntity.ok(notificationService.getByOrderId(orderId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<NotificationModel> update(@PathVariable Long id, @RequestBody NotificationModel notification) {
        return ResponseEntity.ok(notificationService.update(id, notification));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        notificationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
