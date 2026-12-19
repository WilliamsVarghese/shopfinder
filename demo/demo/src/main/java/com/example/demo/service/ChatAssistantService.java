package com.example.demo.service;

import com.example.demo.dto.ChatRequest;
import com.example.demo.dto.ChatResponse;
import com.example.demo.dto.ChatResponse.ProductSummary;
import com.example.demo.dto.ChatResponse.StoreSummary;
import com.example.demo.model.Product;
import com.example.demo.model.Shopkeeper;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.ShopkeeperRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Answers shopper questions using live MongoDB supermarket and product data,
 * optionally enhanced by a server-side Gemini or OpenAI API key.
 */
@Service
public class ChatAssistantService {

    private static final Logger log = LoggerFactory.getLogger(ChatAssistantService.class);
    private static final Pattern NON_ALNUM = Pattern.compile("[^a-z0-9\\s]");

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "a", "an", "is", "are", "was", "were", "be", "to", "of", "and", "or", "in", "on", "at",
            "for", "from", "with", "about", "find", "show", "me", "my", "i", "can", "you", "what", "which",
            "where", "who", "when", "how", "do", "does", "give", "list", "all", "get", "tell", "please",
            "any", "some", "near", "nearby", "around", "store", "stores", "shop", "shops", "supermarket",
            "supermarkets", "market", "mart", "open", "opening", "close", "closing", "hour", "hours",
            "time", "timing", "timings", "phone", "number", "contact", "call", "address", "location",
            "area", "details", "info", "information", "price", "cost", "much", "cheapest", "best",
            "stock", "available", "availability", "buy", "have", "sell", "sells", "selling", "items",
            "item", "products", "product", "grocery", "groceries"
    );

    private final ShopkeeperRepository shopkeeperRepository;
    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Value("${app.ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${app.ai.gemini.model:gemini-2.5-flash}")
    private String geminiModel;

    @Value("${app.ai.openai.api-key:}")
    private String openaiApiKey;

    @Value("${app.ai.openai.model:gpt-4o-mini}")
    private String openaiModel;

    public ChatAssistantService(ShopkeeperRepository shopkeeperRepository,
                                ProductRepository productRepository,
                                ObjectMapper objectMapper) {
        this.shopkeeperRepository = shopkeeperRepository;
        this.productRepository = productRepository;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public Map<String, Object> getStatus() {
        String mode = activeMode();
        return Map.of(
                "mode", mode,
                "llmEnabled", !"local".equals(mode)
        );
    }

    public ChatResponse answer(ChatRequest request) {
        String rawMessage = request.getMessage().trim();
        String lower = normalize(rawMessage);

        List<Shopkeeper> allShops = shopkeeperRepository.findAll();
        List<Product> allProducts = productRepository.findAll();

        Map<String, List<Product>> productsByShop = allProducts.stream()
                .filter(p -> p.getShopName() != null)
                .collect(Collectors.groupingBy(p -> p.getShopName().toLowerCase()));

        List<StoreSummary> allStoreSummaries = allShops.stream()
                .map(s -> toStoreSummary(s, productsByShop.getOrDefault(safeLower(s.getName()), List.of())))
                .toList();

        MatchResult match = findMatches(lower, allStoreSummaries, allProducts);
        List<String> suggestions = buildSuggestions(allStoreSummaries);

        String fallbackReply = buildLocalReply(lower, match, allStoreSummaries);
        String mode = activeMode();

        if (!"local".equals(mode)) {
            String context = buildPublicCatalogContext(allStoreSummaries, allProducts);
            String llmReply = "gemini".equals(mode)
                    ? callGemini(rawMessage, request.getHistory(), context)
                    : callOpenAi(rawMessage, request.getHistory(), context);

            if (llmReply != null && !llmReply.isBlank()) {
                return new ChatResponse(llmReply.trim(), mode, match.stores(), match.products(), suggestions);
            }
            mode = "local";
        }

        return new ChatResponse(fallbackReply, mode, match.stores(), match.products(), suggestions);
    }

    private String activeMode() {
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return "gemini";
        }
        if (openaiApiKey != null && !openaiApiKey.isBlank()) {
            return "openai";
        }
        return "local";
    }

    private StoreSummary toStoreSummary(Shopkeeper s, List<Product> shopProducts) {
        long inStock = shopProducts.stream()
                .filter(p -> "Available".equalsIgnoreCase(p.getAvailability() == null ? "Available" : p.getAvailability()))
                .count();
        return new StoreSummary(
                s.getName(),
                s.getLocation(),
                s.getAddress(),
                s.getPhone(),
                s.getOpeningHours() != null && !s.getOpeningHours().isBlank() ? s.getOpeningHours() : "8:00 AM - 9:30 PM",
                s.getTagline(),
                shopProducts.size(),
                inStock
        );
    }

    private ProductSummary toProductSummary(Product p) {
        return new ProductSummary(
                p.getId(),
                p.getName(),
                p.getPrice(),
                p.getUnit(),
                p.getAvailability() != null ? p.getAvailability() : "Available",
                p.getShopName(),
                p.getLocation(),
                p.getCategory()
        );
    }

    private MatchResult findMatches(String lower, List<StoreSummary> allStores, List<Product> allProducts) {
        boolean asksStore = containsAny(lower, "store", "shop", "supermarket", "mart", "near", "nearby",
                "where", "hour", "open", "close", "closing", "timing", "time", "phone", "call", "number",
                "contact", "address", "location", "direction", "area");
        boolean asksGreeting = isGreeting(lower);
        boolean asksPriceOrItem = containsAny(lower, "price", "cost", "cheap", "cheapest", "stock",
                "available", "buy", "sell", "find", "search");

        // 1. Direct match on store name/location/address tokens
        List<StoreSummary> matchedStores = new ArrayList<>();
        for (StoreSummary store : allStores) {
            String storeName = normalize(store.name());
            String storeLoc = normalize(store.location());
            String storeAddr = normalize(store.address());

            boolean nameHit = false;
            for (String token : storeName.split("\\s+")) {
                if (token.length() >= 4 && !STOP_WORDS.contains(token) && lower.contains(token)) {
                    nameHit = true;
                    break;
                }
            }
            boolean locHit = false;
            for (String token : (storeLoc + " " + storeAddr).split("\\s+")) {
                if (token.length() >= 4 && !STOP_WORDS.contains(token) && lower.contains(token)) {
                    locHit = true;
                    break;
                }
            }
            // Handle short location name like "mg road" or "mg"
            if (storeLoc.contains("mg road") && (lower.contains("mg road") || lower.matches(".*\\bmg\\b.*"))) {
                locHit = true;
            }
            if (nameHit || locHit) {
                matchedStores.add(store);
            }
        }

        // 2. Match products using meaningful keywords
        List<String> keywords = Arrays.stream(lower.split("\\s+"))
                .filter(t -> t.length() >= 3 && !STOP_WORDS.contains(t))
                .toList();

        List<ProductSummary> matchedProducts = List.of();
        if (!keywords.isEmpty()) {
            matchedProducts = allProducts.stream()
                    .filter(p -> {
                        String haystack = normalize(p.getName() + " " + p.getCategory() + " " + p.getShopName());
                        return keywords.stream().anyMatch(haystack::contains);
                    })
                    .sorted(Comparator
                            .comparing((Product p) -> "Available".equalsIgnoreCase(p.getAvailability()) ? 0 : 1)
                            .thenComparing(p -> p.getPrice() != null ? p.getPrice() : Double.MAX_VALUE))
                    .limit(6)
                    .map(this::toProductSummary)
                    .toList();
        }

        // Avoid cluttering store-contact responses with unrelated product hits unless asked
        if (!matchedStores.isEmpty() && asksStore && !asksPriceOrItem) {
            List<StoreSummary> storeMatches = matchedStores;
            boolean matchesOnlyStoreNames = matchedProducts.stream()
                    .allMatch(p -> storeMatches.stream().anyMatch(s -> s.name().equalsIgnoreCase(p.shopName())));
            if (matchesOnlyStoreNames) {
                matchedProducts = List.of();
            }
        }

        // If user asked generally about stores/hours/contact/address with no specific area filter, show all stores
        if (matchedStores.isEmpty() && (asksStore || asksGreeting)) {
            matchedStores = new ArrayList<>(allStores);
        }

        return new MatchResult(matchedStores, matchedProducts, asksStore, asksGreeting);
    }

    private String buildLocalReply(String lower, MatchResult match, List<StoreSummary> allStores) {
        if (allStores.isEmpty()) {
            return "No supermarkets are listed yet. Register a store from the Register page to get started.";
        }

        if (match.asksGreeting()) {
            return "Hi! I can help you find supermarkets by area, check opening hours, phone numbers, addresses, and look up grocery prices. Here are the " + allStores.size() + " stores currently listed:";
        }

        boolean asksHours = containsAny(lower, "hour", "open", "close", "closing", "timing", "time");
        boolean asksContact = containsAny(lower, "phone", "call", "number", "contact", "address", "location", "direction");
        boolean asksEarly = containsAny(lower, "earliest", "early", "morning");
        boolean asksLate = containsAny(lower, "latest", "late", "night");

        if (!match.stores().isEmpty() && asksEarly) {
            StoreSummary earliest = match.stores().get(0);
            for (StoreSummary s : match.stores()) {
                if (openingHourRank(s.openingHours()) < openingHourRank(earliest.openingHours())) {
                    earliest = s;
                }
            }
            return earliest.name() + " opens earliest (" + earliest.openingHours() + ") in " + earliest.location() + ".";
        }

        if (!match.stores().isEmpty() && asksLate) {
            StoreSummary latest = match.stores().get(0);
            for (StoreSummary s : match.stores()) {
                if (closingHourRank(s.openingHours()) > closingHourRank(latest.openingHours())) {
                    latest = s;
                }
            }
            return latest.name() + " stays open latest (" + latest.openingHours() + ") in " + latest.location() + ".";
        }

        if (!match.stores().isEmpty() && match.products().isEmpty()) {
            if (match.stores().size() == 1) {
                StoreSummary s = match.stores().get(0);
                if (asksHours && !asksContact) {
                    return s.name() + " (" + s.location() + ") is open " + s.openingHours() + ".";
                }
                if (asksContact && !asksHours) {
                    return s.name() + " is at " + s.address() + ". Phone: " + s.phone() + ".";
                }
                return "Here are the details for " + s.name() + " — " + s.openingHours() + ", " + s.address() + ", Phone: " + s.phone() + ".";
            }
            if (asksHours) {
                return "Here are the opening hours for the matching supermarkets:";
            }
            if (asksContact) {
                return "Here are the addresses and phone numbers for the matching supermarkets:";
            }
            return "I found " + match.stores().size() + " matching supermarket" + (match.stores().size() == 1 ? "" : "s") + ":";
        }

        if (!match.products().isEmpty()) {
            ProductSummary cheapest = match.products().get(0);
            String storePart = match.stores().isEmpty() ? "" : " and " + match.stores().size() + " matching store(s)";
            return "Found " + match.products().size() + " item" + (match.products().size() == 1 ? "" : "s")
                    + storePart + ". Lowest listed is " + cheapest.name() + " at ₹"
                    + String.format(Locale.ROOT, "%.2f", cheapest.price())
                    + " at " + cheapest.shopName() + " (" + cheapest.availability() + ").";
        }

        return "I couldn't find an exact match for that. Try asking about an area (like Kochi, Edappally, Kakkanad, MG Road, or Aluva), store hours, phone numbers, or a grocery item like milk or rice.";
    }

    private String callGemini(String userMessage, List<ChatRequest.HistoryMessage> history, String catalogContext) {
        try {
            String endpoint = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + URLEncoder.encode(geminiModel, StandardCharsets.UTF_8)
                    + ":generateContent?key=" + URLEncoder.encode(geminiApiKey, StandardCharsets.UTF_8);

            List<Map<String, Object>> contents = new ArrayList<>();
            if (history != null) {
                int start = Math.max(0, history.size() - 6);
                for (int i = start; i < history.size(); i++) {
                    ChatRequest.HistoryMessage hm = history.get(i);
                    if (hm.getText() == null || hm.getText().isBlank()) continue;
                    String role = "assistant".equalsIgnoreCase(hm.getRole()) ? "model" : "user";
                    contents.add(Map.of(
                            "role", role,
                            "parts", List.of(Map.of("text", hm.getText().trim()))
                    ));
                }
            }
            contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", userMessage))));

            Map<String, Object> body = Map.of(
                    "system_instruction", Map.of("parts", List.of(Map.of("text", systemPrompt(catalogContext)))),
                    "contents", contents,
                    "generationConfig", Map.of("temperature", 0.3, "maxOutputTokens", 280)
            );

            HttpRequest httpReq = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> resp = httpClient.send(httpReq, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                log.warn("Gemini API returned HTTP {}", resp.statusCode());
                return null;
            }
            JsonNode root = objectMapper.readTree(resp.body());
            return root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText(null);
        } catch (Exception e) {
            log.warn("Gemini API call failed ({}); falling back to local assistant", e.getClass().getSimpleName());
            return null;
        }
    }

    private String callOpenAi(String userMessage, List<ChatRequest.HistoryMessage> history, String catalogContext) {
        try {
            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt(catalogContext)));
            if (history != null) {
                int start = Math.max(0, history.size() - 6);
                for (int i = start; i < history.size(); i++) {
                    ChatRequest.HistoryMessage hm = history.get(i);
                    if (hm.getText() == null || hm.getText().isBlank()) continue;
                    String role = "assistant".equalsIgnoreCase(hm.getRole()) ? "assistant" : "user";
                    messages.add(Map.of("role", role, "content", hm.getText().trim()));
                }
            }
            messages.add(Map.of("role", "user", "content", userMessage));

            Map<String, Object> body = Map.of(
                    "model", openaiModel,
                    "messages", messages,
                    "temperature", 0.3,
                    "max_tokens", 280
            );

            HttpRequest httpReq = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.openai.com/v1/chat/completions"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + openaiApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> resp = httpClient.send(httpReq, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                log.warn("OpenAI API returned HTTP {}", resp.statusCode());
                return null;
            }
            JsonNode root = objectMapper.readTree(resp.body());
            return root.path("choices").path(0).path("message").path("content").asText(null);
        } catch (Exception e) {
            log.warn("OpenAI API call failed ({}); falling back to local assistant", e.getClass().getSimpleName());
            return null;
        }
    }

    private String systemPrompt(String catalogContext) {
        return "You are the friendly ShopFinder assistant for a local supermarket and grocery discovery website. "
                + "Answer concisely in 2-4 sentences using ONLY the live store and product data below. "
                + "Prioritize accurate supermarket areas, opening hours, phone numbers, addresses, and prices in INR (₹). "
                + "Never invent stores, phone numbers, hours, or prices.\n\n"
                + catalogContext;
    }

    private String buildPublicCatalogContext(List<StoreSummary> stores, List<Product> products) {
        StringBuilder sb = new StringBuilder("SUPERMARKETS:\n");
        for (StoreSummary s : stores) {
            sb.append("- ").append(s.name())
                    .append(" | Area: ").append(s.location())
                    .append(" | Hours: ").append(s.openingHours())
                    .append(" | Phone: ").append(s.phone())
                    .append(" | Address: ").append(s.address())
                    .append(" | Items: ").append(s.productCount())
                    .append(" (").append(s.inStockCount()).append(" in stock)\n");
        }
        sb.append("\nPRODUCTS:\n");
        for (Product p : products) {
            sb.append("- ").append(p.getName())
                    .append(" (").append(p.getUnit()).append(") | ₹").append(p.getPrice())
                    .append(" | ").append(p.getAvailability())
                    .append(" | ").append(p.getShopName())
                    .append(" | ").append(p.getCategory()).append("\n");
        }
        return sb.toString();
    }

    private List<String> buildSuggestions(List<StoreSummary> stores) {
        if (stores.isEmpty()) {
            return List.of("How do I register a store?");
        }
        String firstShop = stores.get(0).name().split("\\s+")[0];
        return List.of(
                "Stores in Kochi",
                "Which store stays open latest?",
                "Phone & address for " + firstShop,
                "Cheapest Basmati Rice"
        );
    }

    private boolean isGreeting(String lower) {
        return lower.matches("^(hi|hello|hey|hii|yo|help|start|menu)(\\b.*)?$")
                || lower.contains("what can you do");
    }

    private boolean containsAny(String text, String... words) {
        for (String w : words) {
            if (text.contains(w)) return true;
        }
        return false;
    }

    private int openingHourRank(String hours) {
        return parseHourMinutes(hours, 0, 8 * 60);
    }

    private int closingHourRank(String hours) {
        return parseHourMinutes(hours, 1, 21 * 60);
    }

    private int parseHourMinutes(String hours, int partIndex, int defaultVal) {
        if (hours == null || !hours.contains("-")) return defaultVal;
        String[] parts = hours.split("-");
        if (parts.length <= partIndex) return defaultVal;
        String part = parts[partIndex].trim().toUpperCase(Locale.ROOT);
        try {
            boolean pm = part.contains("PM");
            boolean am = part.contains("AM");
            String numPart = part.replace("AM", "").replace("PM", "").trim();
            String[] hm = numPart.split(":");
            int h = Integer.parseInt(hm[0].trim());
            int m = hm.length > 1 ? Integer.parseInt(hm[1].trim()) : 0;
            if (pm && h < 12) h += 12;
            if (am && h == 12) h = 0;
            return h * 60 + m;
        } catch (Exception e) {
            return defaultVal;
        }
    }

    private String normalize(String input) {
        if (input == null) return "";
        return NON_ALNUM.matcher(input.toLowerCase(Locale.ROOT)).replaceAll(" ").replaceAll("\\s+", " ").trim();
    }

    private String safeLower(String input) {
        return input == null ? "" : input.toLowerCase(Locale.ROOT);
    }

    private record MatchResult(List<StoreSummary> stores, List<ProductSummary> products,
                               boolean asksStore, boolean asksGreeting) {}
}
