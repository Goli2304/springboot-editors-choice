package com.editorschoice.backend.service;

import com.editorschoice.backend.entity.Notification;
import com.editorschoice.backend.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public Notification createNotification(Notification notification) {
        if (notification.getCreatedAt() == null) {
            notification.setCreatedAt(LocalDateTime.now());
        }
        return notificationRepository.save(notification);
    }

    public List<Notification> getNotificationsByUserId(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Notification updateNotification(String id, Map<String, Object> updates) {
        Optional<Notification> opt = notificationRepository.findById(id);
        if (opt.isPresent()) {
            Notification notif = opt.get();
            if (updates.containsKey("read")) notif.setRead((Boolean) updates.get("read"));
            if (updates.containsKey("title")) notif.setTitle((String) updates.get("title"));
            return notificationRepository.save(notif);
        }
        throw new RuntimeException("Notification not found");
    }
}
