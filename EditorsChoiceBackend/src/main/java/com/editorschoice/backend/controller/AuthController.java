package com.editorschoice.backend.controller;

import com.editorschoice.backend.dto.JwtAuthResponse;
import com.editorschoice.backend.dto.LoginRequest;
import com.editorschoice.backend.dto.SignupRequest;
import com.editorschoice.backend.dto.GoogleLoginRequest;
import com.editorschoice.backend.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    
    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        try {
            JwtAuthResponse response = authService.authenticateUser(loginRequest);
            
            // Map the response format to match frontend expectation { success: true, token, user }
            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("success", true);
            responseBody.put("token", response.getToken());
            responseBody.put("user", response.getUser());
            
            return ResponseEntity.ok(responseBody);
        } catch (Exception e) {
             Map<String, Object> errorBody = new HashMap<>();
             errorBody.put("success", false);
             errorBody.put("message", "Invalid credentials or user does not exist");
             return ResponseEntity.badRequest().body(errorBody);
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody SignupRequest signupRequest) {
        try {
            authService.registerUser(signupRequest);
            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("message", "User registered successfully");
            // Add a mock ID just to satisfy existing frontend `logActivity` call
            Map<String, String> data = new HashMap<>();
            data.put("id", "new-user-id-mock"); 
            responseBody.put("data", data);
            
            return ResponseEntity.ok(responseBody);
        } catch (RuntimeException e) {
             Map<String, Object> errorBody = new HashMap<>();
             errorBody.put("message", e.getMessage());
             return ResponseEntity.badRequest().body(errorBody);
        }
    }

    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(@RequestBody GoogleLoginRequest request) {
        try {
            JwtAuthResponse response = authService.googleLogin(request);
            
            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("success", true);
            responseBody.put("token", response.getToken());
            responseBody.put("user", response.getUser());
            
            return ResponseEntity.ok(responseBody);
        } catch (Exception e) {
             Map<String, Object> errorBody = new HashMap<>();
             errorBody.put("success", false);
             errorBody.put("message", "Google login failed: " + e.getMessage());
             return ResponseEntity.badRequest().body(errorBody);
        }
    }
}
