package com.example.demo.security;

import org.springframework.stereotype.Service;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * In-memory fixed-window rate limiter for authentication endpoints.
 */
@Service
public class RateLimitService {
    private static final long WINDOW_MS = 60_000L;
    private static final int MAX_ATTEMPTS_PER_WINDOW = 15;

    private static class Window {
        long windowStart;
        final AtomicInteger count = new AtomicInteger(0);

        Window(long now) {
            this.windowStart = now;
        }
    }

    private final ConcurrentHashMap<String, Window> buckets = new ConcurrentHashMap<>();

    public boolean allowRequest(String key) {
        return allowRequest(key, MAX_ATTEMPTS_PER_WINDOW);
    }

    public boolean allowRequest(String key, int maxPerWindow) {
        long now = System.currentTimeMillis();
        Window window = buckets.compute(key, (k, existing) -> {
            if (existing == null || now - existing.windowStart >= WINDOW_MS) {
                return new Window(now);
            }
            return existing;
        });
        return window.count.incrementAndGet() <= maxPerWindow;
    }

    public void reset(String key) {
        buckets.remove(key);
    }
}
