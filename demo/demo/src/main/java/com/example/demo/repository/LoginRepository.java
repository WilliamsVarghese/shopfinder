package com.example.demo.repository;

import com.example.demo.model.Login;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface LoginRepository extends MongoRepository<Login, String> {
    Login findByUsername(String username);

    Login findByUsernameAndPassword(String username, String password);
}
