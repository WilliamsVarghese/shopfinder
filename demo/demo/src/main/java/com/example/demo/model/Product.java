package com.example.demo.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "products")
public class Product {

    @Id
    private String id;
    private String name;
    private Double price;
    private String availability;
    private String shopName;

    public Product() {
    }

    public Product(String name, Double price, String availability, String shopName) {
        this.name = name;
        this.price = price;
        this.availability = availability;
        this.shopName = shopName;
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Double getPrice() {
        return price;
    }

    public String getAvailability() {
        return availability;
    }

    public String getShopName() {
        return shopName;
    }

    public void setId(String id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public void setAvailability(String availability) {
        this.availability = availability;
    }

    public void setShopName(String shopName) {
        this.shopName = shopName;
    }

    @Override
    public String toString() {
        return "Product{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", price=" + price +
                ", availability='" + availability + '\'' +
                ", shopName='" + shopName + '\'' +
                '}';
    }
}
