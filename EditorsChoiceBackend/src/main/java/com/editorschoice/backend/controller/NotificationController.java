package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Notification;
import com.editorschoice.backend.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<?> getNotifications(@RequestParam("userId") String userId) {
        return ResponseEntity.ok(notificationService.getNotificationsByUserId(userId));
    }

    @PostMapping
    public ResponseEntity<?> createNotification(@RequestBody Notification notification) {
        return ResponseEntity.ok(notificationService.createNotification(notification));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateNotification(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(notificationService.updateNotification(id, updates));
    }
}
