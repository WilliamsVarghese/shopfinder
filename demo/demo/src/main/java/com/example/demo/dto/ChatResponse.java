package com.example.demo.dto;

import java.util.List;

/**
 * Structured response from {@code POST /api/chat} containing natural text plus live DB cards.
 */
public class ChatResponse {
    private String reply;
    private String mode;
    private List<StoreSummary> stores;
    private List<ProductSummary> products;
    private List<String> suggestions;

    public ChatResponse(String reply, String mode, List<StoreSummary> stores,
                        List<ProductSummary> products, List<String> suggestions) {
        this.reply = reply;
        this.mode = mode;
        this.stores = stores;
        this.products = products;
        this.suggestions = suggestions;
    }

    public String getReply() {
        return reply;
    }

    public String getMode() {
        return mode;
    }

    public List<StoreSummary> getStores() {
        return stores;
    }

    public List<ProductSummary> getProducts() {
        return products;
    }

    public List<String> getSuggestions() {
        return suggestions;
    }

    public record StoreSummary(
            String name,
            String location,
            String address,
            String phone,
            String openingHours,
            String tagline,
            long productCount,
            long inStockCount
    ) {}

    public record ProductSummary(
            String id,
            String name,
            Double price,
            String unit,
            String availability,
            String shopName,
            String location,
            String category
    ) {}
}
