package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Product catalog item stored in the {@code products} collection.
 */
@Document(collection = "products")
public class Product {

    @Id
    private String id;
    private String name;
    private Double price;
    private String availability;
    private String shopName;
    private String ownerUsername;
    private String category;
    private String unit;
    private String location;

    public Product() {
    }

    public Product(String name, Double price, String availability, String shopName,
                   String ownerUsername, String category, String unit, String location) {
        this.name = name;
        this.price = price;
        this.availability = availability;
        this.shopName = shopName;
        this.ownerUsername = ownerUsername;
        this.category = category;
        this.unit = unit;
        this.location = location;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getAvailability() {
        return availability;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }

    public String getShopName() {
        return shopName;
    }

    public void setShopName(String shopName) {
        this.shopName = shopName;
    }

    public String getOwnerUsername() {
        return ownerUsername;
    }

    public void setOwnerUsername(String ownerUsername) {
        this.ownerUsername = ownerUsername;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
