package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.Conversation;
import com.editorschoice.backend.entity.Message;
import com.editorschoice.backend.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    // CONVERSATIONS ENDPOINTS
    @GetMapping("/conversations")
    public ResponseEntity<?> getConversations(@RequestParam("participantIds_like") String userId) {
        return ResponseEntity.ok(chatService.getConversationsByUserId(userId));
    }

    @PostMapping("/conversations")
    public ResponseEntity<?> createConversation(@RequestBody Conversation conversation) {
        return ResponseEntity.ok(chatService.createConversation(conversation));
    }

    @PatchMapping("/conversations/{id}")
    public ResponseEntity<?> updateConversation(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(chatService.updateConversation(id, updates));
    }

    // MESSAGES ENDPOINTS
    @GetMapping("/messages")
    public ResponseEntity<?> getMessages(@RequestParam("conversationId") String conversationId) {
        return ResponseEntity.ok(chatService.getMessagesByConversationId(conversationId));
    }

    @PostMapping("/messages")
    public ResponseEntity<?> sendMessage(@RequestBody Message message) {
        return ResponseEntity.ok(chatService.sendMessage(message));
    }

    @PatchMapping("/messages/{id}")
    public ResponseEntity<?> updateMessage(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        return ResponseEntity.ok(chatService.updateMessage(id, updates));
    }

    @DeleteMapping("/messages/{id}")
    public ResponseEntity<?> deleteMessage(@PathVariable String id) {
        chatService.deleteMessage(id);
        return ResponseEntity.ok().build();
    }
}
