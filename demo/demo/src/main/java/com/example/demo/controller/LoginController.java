package com.example.demo.controller;

import com.example.demo.model.Login;
import com.example.demo.repository.LoginRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.Map;

@RestController

@RequestMapping("/api/auth")
@CrossOrigin(origins = { "${FRONTEND_ORIGIN:http://localhost:3000}" })
public class LoginController {

    @Autowired
    private LoginRepository loginRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Login login) {
        // Check only username and password
        Login user = loginRepository.findByUsernameAndPassword(login.getUsername(), login.getPassword());

        if (user != null) {
            // The role read from MongoDB is used as is ('shopkeeper' or 'USER')
            String role = (user.getRole() != null) ? user.getRole() : "SHOPKEEPER"; // Set default to consistent CAPS

            // Create success response
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login successful");
            response.put("id", user.getId());
            response.put("username", user.getUsername());
            response.put("role", role);
            response.put("name", user.getName());

            // If role was missing, save the default
            if (user.getRole() == null) {
                user.setRole(role);
                loginRepository.save(user);
            }

            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid username or password"));
        }
    }

    @PostMapping("/register-step1")
    public ResponseEntity<?> registerStep1(@RequestBody Login newUser) {
        // Check if username already exists
        Login existingUser = loginRepository.findByUsername(newUser.getUsername());
        if (existingUser != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Username already exists"));
        }

        // Set initial role in consistent uppercase (SHOPKEEPER)
        newUser.setRole("SHOPKEEPER");
        newUser = loginRepository.save(newUser);

        // Return success response with tempId
        Map<String, Object> response = new HashMap<>();
        response.put("tempId", newUser.getId());
        response.put("message", "Step 1 completed successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register-step2")
    public ResponseEntity<?> registerStep2(@RequestBody Login userDetails) {
        Login user = loginRepository.findByUsername(userDetails.getUsername());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found"));
        }

        // Update user details
        user.setName(userDetails.getName());
        user.setAddress(userDetails.getAddress());
        user.setPhone(userDetails.getPhone());
        user.setEmail(userDetails.getEmail());

        user = loginRepository.save(user);
        return ResponseEntity.ok(Map.of(
                "message", "Registration completed successfully",
                "user", user));
    }
}
