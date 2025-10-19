package com.example.demo.repository;

import com.example.demo.model.Shopkeeper;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ShopkeeperRepository extends MongoRepository<Shopkeeper, String> {
    Shopkeeper findByName(String name);

    // search shops whose location contains the given text (case-insensitive)
    List<Shopkeeper> findByLocationContainingIgnoreCase(String location);
}
