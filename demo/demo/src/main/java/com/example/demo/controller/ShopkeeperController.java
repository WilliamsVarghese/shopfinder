package com.example.demo.controller;

import com.example.demo.model.Shopkeeper;
import com.example.demo.repository.ShopkeeperRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shopkeepers")
public class ShopkeeperController {

    private final ShopkeeperRepository repository;

    public ShopkeeperController(ShopkeeperRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Shopkeeper> getAll() {
        return repository.findAll();
    }

    @GetMapping("/{name}")
    public ResponseEntity<?> getByName(@PathVariable String name) {
        Shopkeeper shop = repository.findByNameIgnoreCase(name);
        if (shop == null) {
            shop = repository.findByUsername(name);
        }
        if (shop == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Shop not found"));
        }
        return ResponseEntity.ok(shop);
    }

    @GetMapping("/search")
    public List<Shopkeeper> searchByLocation(@RequestParam(name = "location", required = false) String location) {
        if (location == null || location.trim().isEmpty()) {
            return repository.findAll();
        }
        return repository.findByLocationContainingIgnoreCase(location.trim());
    }
}
