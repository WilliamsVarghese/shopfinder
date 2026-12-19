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
                new Product("Kerala Matta Rice", 68.0, "Available", "Coastal Grocers & Dairy",
                        "coastalgrocers", "Grains & Staples", "1 kg", "Aluva, Kochi"),
                new Product("India Gate Basmati Rice", 145.0, "Available", "FreshMart Supermarket",
                        "freshmart", "Grains & Staples", "1 kg", "Edappally, Kochi"),
                new Product("India Gate Basmati Rice", 138.0, "Available", "DailyNeeds Hypermarket",
                        "dailyneeds", "Grains & Staples", "1 kg", "MG Road, Kochi"),
                new Product("Arabica Filter Coffee", 210.0, "Out of Stock", "FreshMart Supermarket",
                        "freshmart", "Beverages", "250 g", "Edappally, Kochi")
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
        assertEquals(1, res.getStores().size());
        assertEquals("FreshMart Supermarket", res.getStores().get(0).name());
    }

    @Test
    void answersPhoneSeparatelyFromAddress() {
        ChatResponse phoneRes = ask("phone number for FreshMart");
        assertTrue(phoneRes.getReply().contains("9847011223"));
        assertFalse(phoneRes.getReply().contains("42 NH Bypass"));

        ChatResponse addrRes = ask("address of FreshMart");
        assertTrue(addrRes.getReply().contains("42 NH Bypass"));
        assertFalse(addrRes.getReply().contains("9847011223"));
    }

    @Test
    void findsOnlyWinningLatestStore() {
        ChatResponse res = ask("which store stays open latest?");
        assertEquals(1, res.getStores().size());
        assertEquals("DailyNeeds Hypermarket", res.getStores().get(0).name());
        assertTrue(res.getReply().contains("11:00 PM"));
    }

    @Test
    void ranksBasmatiAboveMattaRiceAndShowsSavings() {
        ChatResponse res = ask("price of basmati rice");
        assertEquals("India Gate Basmati Rice", res.getProducts().get(0).name());
        assertEquals(138.0, res.getProducts().get(0).price());
        assertTrue(res.getReply().contains("save ₹7.00"));
    }

    @Test
    void listsOutOfStockItems() {
        ChatResponse res = ask("out of stock items");
        assertEquals(1, res.getProducts().size());
        assertEquals("Arabica Filter Coffee", res.getProducts().get(0).name());
    }

    @Test
    void filtersItemsUnderPrice() {
        ChatResponse res = ask("items under 100");
        assertEquals(1, res.getProducts().size());
        assertEquals("Kerala Matta Rice", res.getProducts().get(0).name());
    }

    @Test
    void greetingDoesNotDumpAllStoreCards() {
        ChatResponse res = ask("hi");
        assertTrue(res.getStores().isEmpty());
        assertTrue(res.getReply().contains("3 supermarkets"));
    }

    @Test
    void reflectsOffTopicQuestion() {
        ChatResponse res = ask("tell me a joke");
        assertTrue(res.getReply().contains("tell me a joke"));
    }
}
