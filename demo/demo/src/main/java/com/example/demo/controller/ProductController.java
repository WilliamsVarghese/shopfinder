package com.example.demo.controller;

import com.example.demo.dto.ProductRequest;
import com.example.demo.model.Login;
import com.example.demo.model.Product;
import com.example.demo.repository.LoginRepository;
import com.example.demo.repository.ProductRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final LoginRepository loginRepository;

    public ProductController(ProductRepository productRepository, LoginRepository loginRepository) {
        this.productRepository = productRepository;
        this.loginRepository = loginRepository;
    }

    @GetMapping
    public List<Product> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String availability,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String shop) {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .filter(p -> category == null || category.isBlank() || "All".equalsIgnoreCase(category)
                        || (p.getCategory() != null && p.getCategory().equalsIgnoreCase(category.trim())))
                .filter(p -> availability == null || availability.isBlank() || "All".equalsIgnoreCase(availability)
                        || (p.getAvailability() != null && p.getAvailability().equalsIgnoreCase(availability.trim())))
                .filter(p -> shop == null || shop.isBlank()
                        || (p.getShopName() != null && p.getShopName().equalsIgnoreCase(shop.trim())))
                .filter(p -> search == null || search.isBlank()
                        || (p.getName() != null && p.getName().toLowerCase().contains(search.trim().toLowerCase())))
                .toList();
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyProducts(Authentication authentication) {
        String username = authentication.getName();
        Login user = loginRepository.findByUsername(username);
        List<Product> owned = productRepository.findByOwnerUsername(username);
        if (owned.isEmpty() && user != null && user.getShopName() != null) {
            owned = productRepository.findByShopNameIgnoreCase(user.getShopName());
        }
        return ResponseEntity.ok(owned);
    }

    @GetMapping("/shop/{shopName}")
    public List<Product> getProductsByShop(@PathVariable String shopName) {
        return productRepository.findByShopNameIgnoreCase(shopName);
    }

    @PostMapping
    public ResponseEntity<?> addProduct(@Valid @RequestBody ProductRequest req, Authentication authentication) {
        Login user = loginRepository.findByUsername(authentication.getName());
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Account not found"));
        }

        String shopDisplayName = (user.getShopName() != null && !user.getShopName().isBlank())
                ? user.getShopName()
                : (user.getName() != null && !user.getName().isBlank() ? user.getName() : user.getUsername());

        Product product = new Product();
        product.setName(req.getName().trim());
        product.setPrice(req.getPrice());
        product.setCategory(req.getCategory().trim());
        product.setUnit(req.getUnit() != null && !req.getUnit().isBlank() ? req.getUnit().trim() : "1 unit");
        product.setAvailability(req.getAvailability() != null ? req.getAvailability() : "Available");
        product.setOwnerUsername(user.getUsername());
        product.setShopName(shopDisplayName);
        product.setLocation(user.getLocation() != null ? user.getLocation() : "Kochi");

        Product saved = productRepository.save(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable String id,
                                           @Valid @RequestBody ProductRequest req,
                                           Authentication authentication) {
        Optional<Product> productData = productRepository.findById(id);
        if (productData.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Product not found"));
        }

        Product product = productData.get();
        if (!isOwner(product, authentication.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "You do not have permission to edit this product"));
        }

        product.setName(req.getName().trim());
        product.setPrice(req.getPrice());
        product.setCategory(req.getCategory().trim());
        if (req.getUnit() != null && !req.getUnit().isBlank()) {
            product.setUnit(req.getUnit().trim());
        }
        if (req.getAvailability() != null) {
            product.setAvailability(req.getAvailability());
        }

        return ResponseEntity.ok(productRepository.save(product));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable String id, Authentication authentication) {
        Optional<Product> productData = productRepository.findById(id);
        if (productData.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Product not found"));
        }

        Product product = productData.get();
        if (!isOwner(product, authentication.getName())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "You do not have permission to delete this product"));
        }

        productRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Product deleted"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable String id) {
        return productRepository.findById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("message", "Product not found")));
    }

    @GetMapping("/search")
    public List<Product> searchProductsByName(@RequestParam(defaultValue = "") String name) {
        if (name.isBlank()) {
            return productRepository.findAll();
        }
        return productRepository.findByNameContainingIgnoreCase(name.trim());
    }

    private boolean isOwner(Product product, String username) {
        if (product.getOwnerUsername() != null) {
            return product.getOwnerUsername().equals(username);
        }
        Login user = loginRepository.findByUsername(username);
        return user != null && user.getShopName() != null
                && user.getShopName().equalsIgnoreCase(product.getShopName());
    }
}
