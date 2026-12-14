package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Public supermarket/shop profile stored in the {@code shopkeepers} collection.
 */
@Document(collection = "shopkeepers")
public class Shopkeeper {
    @Id
    private String id;
    private String username;
    private String name;
    private String address;
    private String phone;
    private String location;
    private String openingHours;
    private String tagline;

    public Shopkeeper() {
    }

    public Shopkeeper(String username, String name, String address, String phone,
                      String location, String openingHours, String tagline) {
        this.username = username;
        this.name = name;
        this.address = address;
        this.phone = phone;
        this.location = location;
        this.openingHours = openingHours;
        this.tagline = tagline;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getOpeningHours() {
        return openingHours;
    }

    public void setOpeningHours(String openingHours) {
        this.openingHours = openingHours;
    }

    public String getTagline() {
        return tagline;
    }

    public void setTagline(String tagline) {
        this.tagline = tagline;
    }
}
