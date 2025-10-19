package com.example.demo.controller;

import com.example.demo.model.Shopkeeper;
import com.example.demo.repository.ShopkeeperRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/shopkeepers")
@CrossOrigin(origins = { "${FRONTEND_ORIGIN:http://localhost:3000}" })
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
    public Shopkeeper getByName(@PathVariable String name) {
        return repository.findByName(name);
    }

    // new search endpoint: /api/shopkeepers/search?location=kochi
    @GetMapping("/search")
    public List<Shopkeeper> searchByLocation(@RequestParam(name = "location", required = false) String location) {
        if (location == null || location.trim().isEmpty()) {
            return repository.findAll();
        }
        return repository.findByLocationContainingIgnoreCase(location.trim());
    }
}
