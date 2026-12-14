package com.example.demo.controller;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.model.Login;
import com.example.demo.model.Shopkeeper;
import com.example.demo.repository.LoginRepository;
import com.example.demo.repository.ShopkeeperRepository;
import com.example.demo.security.JwtService;
import com.example.demo.security.RateLimitService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class LoginController {

    private final LoginRepository loginRepository;
    private final ShopkeeperRepository shopkeeperRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RateLimitService rateLimitService;

    public LoginController(LoginRepository loginRepository,
                           ShopkeeperRepository shopkeeperRepository,
                           PasswordEncoder passwordEncoder,
                           JwtService jwtService,
                           RateLimitService rateLimitService) {
        this.loginRepository = loginRepository;
        this.shopkeeperRepository = shopkeeperRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.rateLimitService = rateLimitService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        String ipKey = "login:" + resolveClientIp(httpRequest);
        String userKey = "login-user:" + request.getUsername().trim().toLowerCase();
        if (!rateLimitService.allowRequest(ipKey) || !rateLimitService.allowRequest(userKey)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many login attempts. Please wait a minute and try again."));
        }

        String normalizedUsername = request.getUsername().trim();
        Login user = loginRepository.findByUsername(normalizedUsername);
        if (user == null || user.getPassword() == null
                || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid username or password"));
        }

        String role = (user.getRole() != null && !user.getRole().isBlank())
                ? user.getRole().toUpperCase()
                : "SHOPKEEPER";
        if (!role.equals(user.getRole())) {
            user.setRole(role);
            loginRepository.save(user);
        }

        rateLimitService.reset(userKey);
        String token = jwtService.generateToken(user.getUsername(), role, user.getShopName());
        return ResponseEntity.ok(AuthResponse.from(user, token, "Login successful"));
    }

    @PostMapping("/register-step1")
    public ResponseEntity<?> registerStep1(@Valid @RequestBody LoginRequest newUser, HttpServletRequest httpRequest) {
        if (!rateLimitService.allowRequest("register:" + resolveClientIp(httpRequest))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many registration attempts. Please try again shortly."));
        }

        Login existingUser = loginRepository.findByUsername(newUser.getUsername().trim());
        if (existingUser != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Username already exists"));
        }

        return ResponseEntity.ok(Map.of("message", "Step 1 validated successfully"));
    }

    @PostMapping({"/register-step2", "/register"})
    public ResponseEntity<?> registerComplete(@Valid @RequestBody RegisterRequest req, HttpServletRequest httpRequest) {
        if (!rateLimitService.allowRequest("register:" + resolveClientIp(httpRequest))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many registration attempts. Please try again shortly."));
        }

        String username = req.getUsername().trim();
        if (loginRepository.findByUsername(username) != null) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "Username already exists"));
        }

        String role = (req.getRole() != null && !req.getRole().isBlank())
                ? req.getRole().toUpperCase()
                : "SHOPKEEPER";

        Login user = new Login();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(role);
        user.setStatus("ACTIVE");
        user.setName(req.getName().trim());
        user.setAddress(req.getAddress().trim());
        user.setPhone(req.getPhone().trim());
        user.setEmail(req.getEmail().trim());

        if ("SHOPKEEPER".equals(role)) {
            String shopDisplayName = (req.getShopName() != null && !req.getShopName().isBlank())
                    ? req.getShopName().trim()
                    : req.getName().trim();
            String location = (req.getLocation() != null && !req.getLocation().isBlank())
                    ? req.getLocation().trim()
                    : "Kochi";
            String hours = (req.getOpeningHours() != null && !req.getOpeningHours().isBlank())
                    ? req.getOpeningHours().trim()
                    : "8:00 AM - 9:30 PM";

            user.setShopName(shopDisplayName);
            user.setLocation(location);

            if (shopkeeperRepository.findByUsername(username) == null) {
                Shopkeeper shop = new Shopkeeper(
                        username,
                        shopDisplayName,
                        req.getAddress().trim(),
                        req.getPhone().trim(),
                        location,
                        hours,
                        "Fresh groceries & everyday essentials"
                );
                shopkeeperRepository.save(shop);
            }
        }

        Login saved = loginRepository.save(user);
        String token = jwtService.generateToken(saved.getUsername(), role, saved.getShopName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(AuthResponse.from(saved, token, "Registration completed successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> currentUser(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Not authenticated"));
        }
        Login user = loginRepository.findByUsername(authentication.getName());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }
        return ResponseEntity.ok(AuthResponse.from(user, null, "OK"));
    }

    @GetMapping("/demo-accounts")
    public List<Map<String, String>> demoAccounts() {
        return List.of(
                Map.of("username", "customer", "role", "USER", "label", "Customer Demo (Aarav Menon)"),
                Map.of("username", "freshmart", "role", "SHOPKEEPER", "label", "FreshMart Supermarket (Edappally)"),
                Map.of("username", "greenbasket", "role", "SHOPKEEPER", "label", "GreenBasket Organics (Kakkanad)")
        );
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
