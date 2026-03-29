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
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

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
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest, HttpServletResponse res) {
        try {
            JwtAuthResponse response = authService.authenticateUser(loginRequest);
            
            ResponseCookie springCookie = ResponseCookie.from("jwt", response.getToken())
                    .httpOnly(true)
                    .secure(false) // Assuming localhost / HTTP for development
                    .path("/")
                    // Removed maxAge so it acts as a session cookie (expires when browser closes)
                    .build();
            res.addHeader(HttpHeaders.SET_COOKIE, springCookie.toString());

            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("success", true);
            // Removing raw token from JSON response body!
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
    public ResponseEntity<?> googleLogin(@RequestBody GoogleLoginRequest request, HttpServletResponse res) {
        try {
            JwtAuthResponse response = authService.googleLogin(request);
            
            ResponseCookie springCookie = ResponseCookie.from("jwt", response.getToken())
                    .httpOnly(true)
                    .secure(false)
                    .path("/")
                    // Removed maxAge so it acts as a session cookie (expires when browser closes)
                    .build();
            res.addHeader(HttpHeaders.SET_COOKIE, springCookie.toString());

            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("success", true);
            responseBody.put("user", response.getUser());
            
            return ResponseEntity.ok(responseBody);
        } catch (Exception e) {
             Map<String, Object> errorBody = new HashMap<>();
             errorBody.put("success", false);
             errorBody.put("message", "Google login failed: " + e.getMessage());
             return ResponseEntity.badRequest().body(errorBody);
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse res) {
        ResponseCookie springCookie = ResponseCookie.from("jwt", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0) // Expire immediately
                .build();
        res.addHeader(HttpHeaders.SET_COOKIE, springCookie.toString());
        
        Map<String, Object> responseBody = new HashMap<>();
        responseBody.put("success", true);
        return ResponseEntity.ok(responseBody);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        try {
            authService.forgotPassword(request.get("email"));
            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("success", true);
            responseBody.put("message", "OTP sent to email");
            return ResponseEntity.ok(responseBody);
        } catch (Exception e) {
            Map<String, Object> errorBody = new HashMap<>();
            errorBody.put("success", false);
            errorBody.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorBody);
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        try {
            authService.resetPassword(request.get("email"), request.get("otp"), request.get("newPassword"));
            Map<String, Object> responseBody = new HashMap<>();
            responseBody.put("success", true);
            responseBody.put("message", "Password reset successfully");
            return ResponseEntity.ok(responseBody);
        } catch (Exception e) {
            Map<String, Object> errorBody = new HashMap<>();
            errorBody.put("success", false);
            errorBody.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorBody);
        }
    }
}
