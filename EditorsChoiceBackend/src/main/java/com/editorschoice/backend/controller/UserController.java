package com.editorschoice.backend.controller;

import com.editorschoice.backend.entity.User;
import com.editorschoice.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(org.springframework.security.core.Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return ResponseEntity.status(401).build();
        }
        
        String username = authentication.getName(); // JWT username
        Optional<User> userOptional = userRepository.findByEmail(username).or(() -> userRepository.findByUsername(username));
        
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            user.setPassword(null);
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.status(401).build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable String id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isPresent()) {
            User found = user.get();
            found.setPassword(null);
            return ResponseEntity.ok(found);
        }
        return ResponseEntity.notFound().build();
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable String id, @RequestBody Map<String, Object> updates) {
        Optional<User> userOptional = userRepository.findById(id);
        if (!userOptional.isPresent()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOptional.get();

        if (updates.containsKey("name")) user.setName((String) updates.get("name"));
        if (updates.containsKey("username")) user.setUsername((String) updates.get("username"));
        if (updates.containsKey("bio")) user.setBio((String) updates.get("bio"));
        if (updates.containsKey("profileImage")) user.setProfileImage((String) updates.get("profileImage"));
        if (updates.containsKey("coverImage")) user.setCoverImage((String) updates.get("coverImage"));
        if (updates.containsKey("profileViews")) user.setProfileViews((Integer) updates.get("profileViews"));
        
        // Client specific fields
        if (updates.containsKey("companyName")) user.setCompanyName((String) updates.get("companyName"));
        if (updates.containsKey("entityType")) user.setEntityType((String) updates.get("entityType"));
        if (updates.containsKey("customEntityType")) user.setCustomEntityType((String) updates.get("customEntityType"));
        if (updates.containsKey("mobileNumber")) user.setMobileNumber((String) updates.get("mobileNumber"));
        if (updates.containsKey("aboutDetails")) user.setAboutDetails((String) updates.get("aboutDetails"));

        userRepository.save(user);

        user.setPassword(null);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}
