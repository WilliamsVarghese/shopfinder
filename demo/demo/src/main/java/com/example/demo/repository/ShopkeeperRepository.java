package com.example.demo.repository;

import com.example.demo.model.Shopkeeper;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ShopkeeperRepository extends MongoRepository<Shopkeeper, String> {
    Shopkeeper findByNameIgnoreCase(String name);

    Shopkeeper findByUsername(String username);

    List<Shopkeeper> findByLocationContainingIgnoreCase(String location);
}
