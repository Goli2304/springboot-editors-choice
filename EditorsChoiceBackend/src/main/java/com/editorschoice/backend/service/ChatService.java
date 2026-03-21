package com.editorschoice.backend.service;

import com.editorschoice.backend.entity.Conversation;
import com.editorschoice.backend.entity.Message;
import com.editorschoice.backend.repository.ConversationRepository;
import com.editorschoice.backend.repository.MessageRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;

    public ChatService(ConversationRepository conversationRepository, MessageRepository messageRepository) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
    }

    // Conversations
    public Conversation createConversation(Conversation conversation) {
        if (conversation.getLastTimestamp() == null) {
            conversation.setLastTimestamp(LocalDateTime.now());
        }
        return conversationRepository.save(conversation);
    }

    public List<Conversation> getConversationsByUserId(String userId) {
        return conversationRepository.findByParticipantIdsContainingOrderByLastTimestampDesc(userId);
    }

    public Conversation updateConversation(String id, Map<String, Object> updates) {
        Optional<Conversation> optional = conversationRepository.findById(id);
        if (optional.isPresent()) {
            Conversation conv = optional.get();
            if (updates.containsKey("lastMessage")) conv.setLastMessage((String) updates.get("lastMessage"));
            
            // Assume we update timestamp on any new message
            conv.setLastTimestamp(LocalDateTime.now());
            return conversationRepository.save(conv);
        }
        throw new RuntimeException("Conversation not found");
    }

    // Messages
    public Message sendMessage(Message message) {
        if (message.getTimestamp() == null) {
            message.setTimestamp(LocalDateTime.now());
        }
        return messageRepository.save(message);
    }

    public List<Message> getMessagesByConversationId(String conversationId) {
        return messageRepository.findByConversationIdOrderByTimestampAsc(conversationId);
    }

    public Message updateMessage(String id, Map<String, Object> updates) {
        Optional<Message> optional = messageRepository.findById(id);
        if (optional.isPresent()) {
            Message msg = optional.get();
            if (updates.containsKey("content")) msg.setContent((String) updates.get("content"));
            if (updates.containsKey("read")) msg.setRead((Boolean) updates.get("read"));
            return messageRepository.save(msg);
        }
        throw new RuntimeException("Message not found");
    }

    public void deleteMessage(String id) {
        messageRepository.deleteById(id);
    }
}
