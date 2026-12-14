package com.example.demo.dto;

import com.example.demo.model.Login;

/**
 * Sanitized authentication response excluding password hashes.
 */
public class AuthResponse {
    private String message;
    private String token;
    private String id;
    private String username;
    private String role;
    private String name;
    private String shopName;
    private String location;

    public static AuthResponse from(Login user, String token, String message) {
        AuthResponse res = new AuthResponse();
        res.message = message;
        res.token = token;
        res.id = user.getId();
        res.username = user.getUsername();
        res.role = user.getRole();
        res.name = user.getName();
        res.shopName = user.getShopName();
        res.location = user.getLocation();
        return res;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }

    public String getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public String getName() {
        return name;
    }

    public String getShopName() {
        return shopName;
    }

    public String getLocation() {
        return location;
    }
}
