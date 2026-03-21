package com.editorschoice.backend;

import com.editorschoice.backend.entity.Role;
import com.editorschoice.backend.entity.User;
import com.editorschoice.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@SpringBootApplication
public class BackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendApplication.class, args);
	}

	@Bean
	CommandLineRunner initAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			if (!userRepository.existsByEmail("admin@editorschoice.com")) {
				User admin = new User();
				admin.setUsername("admin");
				admin.setFirstName("Super");
				admin.setLastName("Admin");
				admin.setName("Super Admin");
				admin.setEmail("admin@editorschoice.com");
				admin.setPassword(passwordEncoder.encode("admin123"));
				admin.setRole(Role.ADMIN);
				admin.setEnabled(true);
				admin.setCreatedAt(LocalDateTime.now());
				userRepository.save(admin);
				System.out.println("Default Admin user created successfully: admin@editorschoice.com | admin123");
			}
		};
	}
}
