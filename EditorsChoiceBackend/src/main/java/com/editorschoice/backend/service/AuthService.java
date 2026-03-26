package com.editorschoice.backend.service;

import com.editorschoice.backend.dto.JwtAuthResponse;
import com.editorschoice.backend.dto.LoginRequest;
import com.editorschoice.backend.dto.SignupRequest;
import com.editorschoice.backend.dto.GoogleLoginRequest;
import com.editorschoice.backend.entity.Role;
import com.editorschoice.backend.entity.User;
import com.editorschoice.backend.repository.UserRepository;
import com.editorschoice.backend.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Random;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final EmailService emailService;
    
    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager, JwtTokenProvider tokenProvider, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.tokenProvider = tokenProvider;
        this.emailService = emailService;
    }

    public void registerUser(SignupRequest signupRequest) {
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        if (userRepository.existsByUsername(signupRequest.getUsername())) {
             throw new RuntimeException("Error: Username is already taken!");
        }

        // Create new user's account
        User user = new User();
        user.setUsername(signupRequest.getUsername());
        user.setFirstName(signupRequest.getFirstName());
        user.setLastName(signupRequest.getLastName());
        user.setName(signupRequest.getFirstName() + " " + signupRequest.getLastName());
        user.setEmail(signupRequest.getEmail());
        user.setPhone(signupRequest.getPhone());
        user.setPassword(passwordEncoder.encode(signupRequest.getPassword()));
        user.setRole(signupRequest.getRole());
        user.setProfileImage("");
        user.setBio("");
        user.setFollowersCount(0);
        user.setFollowingCount(0);
        user.setEnabled(true);
        user.setCreatedAt(LocalDateTime.now());

        userRepository.save(user);
    }

    public JwtAuthResponse authenticateUser(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getIdentifier(),
                        loginRequest.getPassword()
                )
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        
        // Find user by email or username based on what was provided
        User user = userRepository.findByEmail(loginRequest.getIdentifier())
                   .orElseGet(() -> userRepository.findByUsername(loginRequest.getIdentifier())
                       .orElseThrow(() -> new RuntimeException("User not found")));

        // Return token and user data without password
        user.setPassword(null);
        return new JwtAuthResponse(jwt, user);
    }

    public JwtAuthResponse googleLogin(GoogleLoginRequest googleRequest) {
        User user = userRepository.findByEmail(googleRequest.getEmail()).orElse(null);

        if (user == null) {
            // Auto-register
            user = new User();
            user.setUsername(googleRequest.getEmail().split("@")[0]);
            user.setFirstName(googleRequest.getFirstName() != null ? googleRequest.getFirstName() : "");
            user.setLastName(googleRequest.getLastName() != null ? googleRequest.getLastName() : "");
            user.setName(googleRequest.getName() != null ? googleRequest.getName() : "");
            user.setEmail(googleRequest.getEmail());
            // Dummy password for Google users
            user.setPassword(passwordEncoder.encode("google_" + googleRequest.getGoogleId()));
            
            Role userRole = Role.CREATOR;
            if (googleRequest.getRole() != null) {
                try {
                    userRole = Role.valueOf(googleRequest.getRole().toUpperCase());
                } catch (IllegalArgumentException e) {
                    userRole = Role.CREATOR;
                }
            }
            user.setRole(userRole);
            
            user.setProfileImage(googleRequest.getProfileImage() != null ? googleRequest.getProfileImage() : "");
            user.setBio("Joined via Google");
            user.setFollowersCount(0);
            user.setFollowingCount(0);
            user.setEnabled(true);
            user.setCreatedAt(LocalDateTime.now());

            user = userRepository.save(user);
        }

        // Generate JWT directly
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                user.getEmail(),
                null,
                Collections.singletonList(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()))
        );

        String jwt = tokenProvider.generateToken(authentication);
        user.setPassword(null);
        return new JwtAuthResponse(jwt, user);
    }

    public void forgotPassword(String email) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        String otp = String.format("%06d", new Random().nextInt(999999));
        user.setResetOtp(otp);
        user.setResetOtpExpiry(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);
        emailService.sendPasswordResetEmail(user.getEmail(), otp);
    }

    public void resetPassword(String email, String otp, String newPassword) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getResetOtp() == null || !user.getResetOtp().equals(otp)) {
            throw new RuntimeException("Invalid OTP");
        }
        if (user.getResetOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP has expired");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetOtp(null);
        user.setResetOtpExpiry(null);
        userRepository.save(user);
    }
}
