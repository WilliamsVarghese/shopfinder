package com.example.demo.controller;

import com.example.demo.dto.ChatRequest;
import com.example.demo.dto.ChatResponse;
import com.example.demo.security.RateLimitService;
import com.example.demo.service.ChatAssistantService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Public chatbot endpoints backed by live MongoDB data and optional server-side LLM APIs.
 */
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatAssistantService chatAssistantService;
    private final RateLimitService rateLimitService;

    public ChatController(ChatAssistantService chatAssistantService, RateLimitService rateLimitService) {
        this.chatAssistantService = chatAssistantService;
        this.rateLimitService = rateLimitService;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        return chatAssistantService.getStatus();
    }

    @PostMapping
    public ResponseEntity<?> chat(@Valid @RequestBody ChatRequest request, HttpServletRequest httpRequest) {
        String ipKey = "chat:" + resolveClientIp(httpRequest);
        if (!rateLimitService.allowRequest(ipKey, 30)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("message", "Too many messages. Please wait a minute and try again."));
        }

        ChatResponse response = chatAssistantService.answer(request);
        return ResponseEntity.ok(response);
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
