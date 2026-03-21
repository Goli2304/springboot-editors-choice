package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.ContactMessage;
import com.editorschoice.backend.repository.ContactMessageRepository;
import com.editorschoice.backend.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contactMessages")
public class ContactController {

    @Autowired
    private ContactMessageRepository contactRepository;

    @Autowired
    private EmailService emailService;

    @GetMapping
    public ResponseEntity<List<ContactMessage>> getAllMessages() {
        return ResponseEntity.ok(contactRepository.findAllByOrderByCreatedAtDesc());
    }

    @PostMapping
    public ResponseEntity<ContactMessage> submitContactMessage(@RequestBody ContactMessage message) {
        // 1. Save to MongoDB
        ContactMessage savedMessage = contactRepository.save(message);
        
        // 2. Dispatch Email
        emailService.sendContactEmail(savedMessage);

        return ResponseEntity.ok(savedMessage);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ContactMessage> updateMessageStatus(@PathVariable String id, @RequestBody ContactMessage updates) {
        return contactRepository.findById(id).map(msg -> {
            if (updates.getStatus() != null) msg.setStatus(updates.getStatus());
            return ResponseEntity.ok(contactRepository.save(msg));
        }).orElse(ResponseEntity.notFound().build());
    }
}
