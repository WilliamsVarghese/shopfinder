package com.example.demo.controller;

import com.example.demo.model.Product;
import com.example.demo.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = { "${FRONTEND_ORIGIN:http://localhost:3000}" }) // Allow configurable frontend origin
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @GetMapping("/shop/{shopName}")
    public List<Product> getProductsByShop(@PathVariable String shopName) {
        return productRepository.findByShopName(shopName);
    }

    @PostMapping
    public ResponseEntity<?> addProduct(@RequestBody Product product) {
        // Validate required fields
        if (product.getName() == null || product.getPrice() == null || product.getShopName() == null) {
            return ResponseEntity.badRequest().body("Name, price and shop name are required");
        }

        // Set default availability if not provided
        if (product.getAvailability() == null) {
            product.setAvailability("Available");
        }

        Product savedProduct = productRepository.save(product);
        return ResponseEntity.ok(savedProduct);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable String id, @RequestBody Product productDetails) {
        Optional<Product> productData = productRepository.findById(id);

        if (productData.isPresent()) {
            Product product = productData.get();
            product.setName(productDetails.getName());
            product.setPrice(productDetails.getPrice());
            product.setShopName(productDetails.getShopName());

            // Only update availability if provided
            if (productDetails.getAvailability() != null) {
                product.setAvailability(productDetails.getAvailability());
            }

            return ResponseEntity.ok(productRepository.save(product));
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable String id) {
        productRepository.deleteById(id);
    }

    @GetMapping("/{id}")
    public Optional<Product> getProductById(@PathVariable String id) {
        return productRepository.findById(id);
    }

    @GetMapping("/search")
    public List<Product> searchProductsByName(@RequestParam String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }
}
