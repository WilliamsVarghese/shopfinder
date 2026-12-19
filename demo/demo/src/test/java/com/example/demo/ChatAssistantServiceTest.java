package com.example.demo;

import com.example.demo.dto.ChatRequest;
import com.example.demo.dto.ChatResponse;
import com.example.demo.model.Product;
import com.example.demo.model.Shopkeeper;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.ShopkeeperRepository;
import com.example.demo.service.ChatAssistantService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ChatAssistantServiceTest {

    private ChatAssistantService service;

    @BeforeEach
    void setUp() {
        ShopkeeperRepository shopRepo = mock(ShopkeeperRepository.class);
        ProductRepository productRepo = mock(ProductRepository.class);

        when(shopRepo.findAll()).thenReturn(List.of(
                new Shopkeeper("freshmart", "FreshMart Supermarket", "42 NH Bypass, Edappally, Kochi",
                        "9847011223", "Edappally, Kochi", "8:00 AM - 10:00 PM", "Daily fresh produce"),
                new Shopkeeper("dailyneeds", "DailyNeeds Hypermarket", "210 MG Road, Ernakulam, Kochi",
                        "9847033445", "MG Road, Kochi", "7:00 AM - 11:00 PM", "One-stop grocery"),
                new Shopkeeper("coastalgrocers", "Coastal Grocers & Dairy", "9 Bank Junction, Aluva, Kochi",
                        "9847044556", "Aluva, Kochi", "6:30 AM - 9:30 PM", "Early-morning dairy")
        ));

        when(productRepo.findAll()).thenReturn(List.of(
                new Product("India Gate Basmati Rice", 145.0, "Available", "FreshMart Supermarket",
                        "freshmart", "Grains & Staples", "1 kg", "Edappally, Kochi"),
                new Product("India Gate Basmati Rice", 138.0, "Available", "DailyNeeds Hypermarket",
                        "dailyneeds", "Grains & Staples", "1 kg", "MG Road, Kochi")
        ));

        service = new ChatAssistantService(shopRepo, productRepo, new ObjectMapper());
    }

    private ChatResponse ask(String message) {
        ChatRequest req = new ChatRequest();
        req.setMessage(message);
        return service.answer(req);
    }

    @Test
    void findsStoreByArea() {
        ChatResponse res = ask("stores in edappally");
        assertEquals("local", res.getMode());
        assertEquals(1, res.getStores().size());
        assertEquals("FreshMart Supermarket", res.getStores().get(0).name());
        assertTrue(res.getProducts().isEmpty());
    }

    @Test
    void answersPhoneAndAddress() {
        ChatResponse res = ask("phone and address for FreshMart");
        assertEquals(1, res.getStores().size());
        assertTrue(res.getReply().contains("9847011223"));
        assertTrue(res.getReply().contains("42 NH Bypass"));
    }

    @Test
    void findsStoreOpenLatest() {
        ChatResponse res = ask("which store stays open latest?");
        assertTrue(res.getReply().contains("DailyNeeds Hypermarket"));
        assertTrue(res.getReply().contains("11:00 PM"));
    }

    @Test
    void findsCheapestProduct() {
        ChatResponse res = ask("cheapest basmati rice");
        assertEquals(2, res.getProducts().size());
        assertEquals(138.0, res.getProducts().get(0).price());
        assertTrue(res.getReply().contains("DailyNeeds Hypermarket"));
    }
}
