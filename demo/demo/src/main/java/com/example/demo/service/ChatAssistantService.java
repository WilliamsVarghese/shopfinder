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
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.Matcher;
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
    private static final Pattern MAX_PRICE_PATTERN = Pattern.compile(
            "(?:under|below|less than|cheaper than|max|within|upto|up to)\\s*(?:rs\\.?|inr)?\\s*(\\d+(?:\\.\\d+)?)");
    private static final Pattern MIN_PRICE_PATTERN = Pattern.compile(
            "(?:above|over|more than|greater than|min|at least)\\s*(?:rs\\.?|inr)?\\s*(\\d+(?:\\.\\d+)?)");

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "a", "an", "is", "are", "was", "were", "be", "to", "of", "and", "or", "in", "on", "at",
            "for", "from", "with", "about", "find", "show", "me", "my", "i", "can", "you", "what", "which",
            "where", "who", "when", "how", "do", "does", "did", "give", "list", "all", "get", "tell", "please",
            "any", "some", "near", "nearby", "around", "store", "stores", "shop", "shops", "supermarket",
            "supermarkets", "market", "mart", "open", "opens", "opening", "close", "closes", "closing",
            "hour", "hours", "time", "timing", "timings", "phone", "number", "contact", "call", "address",
            "location", "area", "details", "info", "information", "price", "prices", "cost", "much", "cheap",
            "cheapest", "lowest", "compare", "stock", "available", "availability", "buy", "have", "sell",
            "sells", "selling", "item", "items", "product", "products", "grocery", "groceries", "stays",
            "stay", "late", "latest", "early", "earliest", "now", "right", "currently", "today", "under",
            "below", "less", "more", "above", "over", "than", "rs", "inr", "there", "that", "this", "it"
    );

    private static final Map<String, String> CATEGORY_SYNONYMS = Map.ofEntries(
            Map.entry("fruit", "Fruits & Vegetables"),
            Map.entry("fruits", "Fruits & Vegetables"),
            Map.entry("veg", "Fruits & Vegetables"),
            Map.entry("veggie", "Fruits & Vegetables"),
            Map.entry("veggies", "Fruits & Vegetables"),
            Map.entry("vegetable", "Fruits & Vegetables"),
            Map.entry("vegetables", "Fruits & Vegetables"),
            Map.entry("produce", "Fruits & Vegetables"),
            Map.entry("dairy", "Dairy & Bakery"),
            Map.entry("bakery", "Dairy & Bakery"),
            Map.entry("grain", "Grains & Staples"),
            Map.entry("grains", "Grains & Staples"),
            Map.entry("staple", "Grains & Staples"),
            Map.entry("staples", "Grains & Staples"),
            Map.entry("pantry", "Grains & Staples"),
            Map.entry("beverage", "Beverages"),
            Map.entry("beverages", "Beverages"),
            Map.entry("drink", "Beverages"),
            Map.entry("drinks", "Beverages"),
            Map.entry("snack", "Snacks"),
            Map.entry("snacks", "Snacks"),
            Map.entry("household", "Household"),
            Map.entry("cleaning", "Household"),
            Map.entry("homecare", "Household")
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
                .collect(Collectors.groupingBy(p -> safeLower(p.getShopName())));

        List<StoreSummary> allStoreSummaries = allShops.stream()
                .map(s -> toStoreSummary(s, productsByShop.getOrDefault(safeLower(s.getName()), List.of())))
                .toList();

        ChatResponse localResponse = buildSmartLocalResponse(rawMessage, lower, allStoreSummaries, allProducts);
        String mode = activeMode();

        if (!"local".equals(mode)) {
            String context = buildPublicCatalogContext(allStoreSummaries, allProducts);
            String llmReply = "gemini".equals(mode)
                    ? callGemini(rawMessage, request.getHistory(), context)
                    : callOpenAi(rawMessage, request.getHistory(), context);

            if (llmReply != null && !llmReply.isBlank()) {
                return new ChatResponse(llmReply.trim(), mode,
                        localResponse.getStores(), localResponse.getProducts(), localResponse.getSuggestions());
            }
        }

        return localResponse;
    }

    private ChatResponse buildSmartLocalResponse(String rawMessage, String lower,
                                                 List<StoreSummary> allStores, List<Product> allProducts) {
        if (allStores.isEmpty() && allProducts.isEmpty()) {
            return new ChatResponse(
                    "No supermarkets or groceries are listed yet. Register a store on the Register page to get started.",
                    "local", List.of(), List.of(), List.of("How do I register a store?")
            );
        }

        // 1. Conversational intents
        if (matchesRegex(lower, "^(hi|hello|hey|hii|yo|good morning|good afternoon|good evening)(\\b.*)?$")) {
            return new ChatResponse(
                    "Hi! I'm the ShopFinder Assistant. Right now I have live data for " + allStores.size()
                            + " supermarkets and " + allProducts.size()
                            + " grocery items. Ask me about store locations, hours, phone numbers, open-now stores, or cheapest prices!",
                    "local", List.of(), List.of(),
                    List.of("Which stores are open now?", "Stores in Kochi", "Cheapest Basmati Rice", "Out of stock items")
            );
        }

        if (containsAny(lower, "thank you", "thanks", "thx", "awesome", "great job")) {
            return new ChatResponse(
                    "You're welcome! Let me know if you want to check another store's hours, phone number, or compare a grocery price.",
                    "local", List.of(), List.of(),
                    List.of("Which store stays open latest?", "Show categories", "Browse cheapest items")
            );
        }

        if (matchesRegex(lower, "^(bye|goodbye|see you|exit|cya)(\\b.*)?$")) {
            return new ChatResponse(
                    "Happy shopping! Come back anytime you want to compare local supermarket prices or hours.",
                    "local", List.of(), List.of(),
                    List.of("Stores in Kochi", "Cheapest Milk")
            );
        }

        if (containsAny(lower, "how are you", "who are you", "what are you", "what can you do", "help me", "menu")
                || lower.equals("help")) {
            return new ChatResponse(
                    "I'm the ShopFinder Assistant connected directly to your live MongoDB catalog ("
                            + allStores.size() + " stores, " + allProducts.size() + " items).\n"
                            + "You can ask me:\n"
                            + "• Store info: \"Phone for FreshMart\", \"Address of DailyNeeds\", \"Stores in Kakkanad\"\n"
                            + "• Hours: \"Which stores are open now?\", \"Which store stays open latest?\"\n"
                            + "• Prices & stock: \"Compare Basmati Rice\", \"Items under ₹60\", \"Out of stock items\"\n"
                            + "• App help: \"How do I register a store?\", \"How does the shopping list work?\"",
                    "local", List.of(), List.of(),
                    List.of("Which stores are open now?", "Compare Basmati Rice", "Items under ₹60", "Show categories")
            );
        }

        // 2. App usage / platform help intents
        if (containsAny(lower, "register", "sign up", "signup", "create account", "add my store", "list my shop", "join")) {
            return new ChatResponse(
                    "To register a supermarket or customer account, click Register in the top navigation bar, choose Customer or Shopkeeper, complete your username/password in Step 1, and enter your store name, area, address, opening hours, phone, and email in Step 2. New stores appear in the directory right away!",
                    "local", List.of(), List.of(),
                    List.of("How do I log in?", "Stores in Kochi", "How does the shopping list work?")
            );
        }

        if (containsAny(lower, "login", "log in", "sign in", "demo account", "password")) {
            return new ChatResponse(
                    "Click Sign In in the navbar to log in. For quick testing, use one of the one-click demo buttons on the Login page: customer, freshmart, or greenbasket (demo password: demo123).",
                    "local", List.of(), List.of(),
                    List.of("How do I register a store?", "Stores in Kochi", "Compare Milk")
            );
        }

        if (containsAny(lower, "shopping list", "cart", "wishlist", "my list")) {
            return new ChatResponse(
                    "Tap \"+ List\" on any product card (or inside this chat) to add it to your Shopping List. Click the List button in the top navbar anytime to view items grouped by supermarket, update quantities, check items off, and see your estimated total.",
                    "local", List.of(), List.of(),
                    List.of("Cheapest Basmati Rice", "Items under ₹60", "Stores in Kochi")
            );
        }

        // 3. Summary / stats / counts
        if (containsAny(lower, "how many", "total stores", "total products", "summary", "stats", "overview")) {
            long inStock = allProducts.stream().filter(this::isAvailable).count();
            long outStock = allProducts.size() - inStock;
            DoubleSummaryStatistics stats = allProducts.stream()
                    .filter(p -> p.getPrice() != null)
                    .mapToDouble(Product::getPrice)
                    .summaryStatistics();
            long categoryCount = allProducts.stream().map(Product::getCategory).filter(Objects::nonNull).distinct().count();
            String range = stats.getCount() > 0
                    ? String.format(Locale.ROOT, "₹%.2f – ₹%.2f (avg ₹%.2f)", stats.getMin(), stats.getMax(), stats.getAverage())
                    : "N/A";
            return new ChatResponse(
                    "ShopFinder currently has:\n"
                            + "• " + allStores.size() + " supermarkets across Kochi\n"
                            + "• " + allProducts.size() + " grocery items (" + inStock + " in stock, " + outStock + " out of stock)\n"
                            + "• " + categoryCount + " categories\n"
                            + "• Price range: " + range,
                    "local", List.of(), List.of(),
                    List.of("Show categories", "Out of stock items", "Stores in Kochi", "Most expensive item")
            );
        }

        // 4. Category listing
        if (containsAny(lower, "categories", "category", "aisles", "aisle", "sections", "what do you sell")) {
            Map<String, Long> counts = allProducts.stream()
                    .collect(Collectors.groupingBy(
                            p -> p.getCategory() != null ? p.getCategory() : "Grocery",
                            LinkedHashMap::new,
                            Collectors.counting()));
            String listText = counts.entrySet().stream()
                    .map(e -> "• " + e.getKey() + " (" + e.getValue() + " items)")
                    .collect(Collectors.joining("\n"));
            return new ChatResponse(
                    "Here are the grocery categories available right now:\n" + listText,
                    "local", List.of(), List.of(),
                    List.of("Fruits & Vegetables", "Dairy & Bakery", "Grains & Staples", "Beverages")
            );
        }

        // 5. Out-of-stock / unavailable items
        if (containsAny(lower, "out of stock", "unavailable", "sold out", "not available", "missing item", "restock")) {
            List<ProductSummary> oos = allProducts.stream()
                    .filter(p -> !isAvailable(p))
                    .map(this::toProductSummary)
                    .toList();
            if (oos.isEmpty()) {
                return new ChatResponse("Good news — every listed item is currently in stock!", "local",
                        List.of(), List.of(), List.of("Cheapest items", "Stores in Kochi"));
            }
            String names = oos.stream()
                    .map(p -> "• " + p.name() + " at " + p.shopName() + " (₹" + fmt(p.price()) + ")")
                    .collect(Collectors.joining("\n"));
            return new ChatResponse(
                    "There are currently " + oos.size() + " out-of-stock items:\n" + names,
                    "local", List.of(), oos,
                    List.of("Cheapest Basmati Rice", "Which stores are open now?", "Show categories")
            );
        }

        // 6. Store matching & specific store questions
        List<StoreSummary> matchedStores = matchStores(lower, allStores);
        boolean asksStoreOnly = containsAny(lower, "store", "shop", "supermarket", "mart", "near", "nearby",
                "where", "hour", "opens", "open", "close", "closes", "closing", "timing", "time",
                "phone", "call", "number", "contact", "address", "location", "direction", "area");
        boolean asksHours = containsAny(lower, "hour", "open", "opens", "close", "closes", "closing", "timing", "time");
        boolean asksOpenNow = containsAny(lower, "open now", "right now", "currently open", "open today");
        boolean asksPhone = containsAny(lower, "phone", "call", "number", "contact");
        boolean asksAddress = containsAny(lower, "address", "location", "where", "direction");
        boolean asksEarly = containsAny(lower, "earliest", "early", "first to open", "morning");
        boolean asksLate = containsAny(lower, "latest", "late", "last to close", "night");
        boolean asksStoreInventory = containsAny(lower, "what does", "sell", "sells", "inventory", "items at", "items in", "products at", "products in", "available at");

        // 6a. Open right now (uses actual current local time)
        if (asksOpenNow) {
            LocalTime now = LocalTime.now();
            int nowMin = now.getHour() * 60 + now.getMinute();
            String formattedNow = now.format(DateTimeFormatter.ofPattern("h:mm a", Locale.ROOT));
            List<StoreSummary> openNow = allStores.stream()
                    .filter(s -> nowMin >= openingHourRank(s.openingHours()) && nowMin <= closingHourRank(s.openingHours()))
                    .toList();
            if (openNow.isEmpty()) {
                StoreSummary earliest = allStores.stream()
                        .min(Comparator.comparingInt(s -> openingHourRank(s.openingHours())))
                        .orElse(allStores.get(0));
                return new ChatResponse(
                        "It's " + formattedNow + " right now — all listed supermarkets are currently closed. "
                                + earliest.name() + " opens earliest at " + earliest.openingHours() + ".",
                        "local", List.of(earliest), List.of(),
                        List.of("Opening hours", "Which store opens earliest?", "Stores in Kochi")
                );
            }
            String lines = openNow.stream()
                    .map(s -> "• " + s.name() + " (" + s.location() + ") — " + s.openingHours())
                    .collect(Collectors.joining("\n"));
            return new ChatResponse(
                    "As of " + formattedNow + ", " + openNow.size() + " supermarket"
                            + (openNow.size() == 1 ? " is" : "s are") + " open:\n" + lines,
                    "local", openNow, List.of(),
                    List.of("Which store stays open latest?", "Cheapest Milk", "Compare Basmati Rice")
            );
        }

        // 6b. Earliest / Latest opening store (return ONLY the winning store card!)
        if (asksEarly) {
            List<StoreSummary> pool = matchedStores.isEmpty() ? allStores : matchedStores;
            StoreSummary earliest = pool.stream()
                    .min(Comparator.comparingInt(s -> openingHourRank(s.openingHours())))
                    .orElse(pool.get(0));
            return new ChatResponse(
                    earliest.name() + " opens earliest at " + earliest.openingHours()
                            + " in " + earliest.location() + ". Address: " + earliest.address() + ".",
                    "local", List.of(earliest), List.of(),
                    List.of("Which store stays open latest?", "Items at " + shortName(earliest), "Phone for " + shortName(earliest))
            );
        }

        if (asksLate) {
            List<StoreSummary> pool = matchedStores.isEmpty() ? allStores : matchedStores;
            StoreSummary latest = pool.stream()
                    .max(Comparator.comparingInt(s -> closingHourRank(s.openingHours())))
                    .orElse(pool.get(0));
            return new ChatResponse(
                    latest.name() + " stays open latest (" + latest.openingHours()
                            + ") in " + latest.location() + ". Phone: " + latest.phone() + ".",
                    "local", List.of(latest), List.of(),
                    List.of("Which store opens earliest?", "Items at " + shortName(latest), "Address of " + shortName(latest))
            );
        }

        // 6c. Specific store inventory ("items at greenbasket", "what does freshmart sell")
        if (matchedStores.size() == 1 && asksStoreInventory) {
            StoreSummary store = matchedStores.get(0);
            List<ProductSummary> storeProds = allProducts.stream()
                    .filter(p -> store.name().equalsIgnoreCase(p.getShopName()))
                    .sorted(Comparator.comparing((Product p) -> isAvailable(p) ? 0 : 1)
                            .thenComparing(p -> p.getPrice() != null ? p.getPrice() : Double.MAX_VALUE))
                    .limit(8)
                    .map(this::toProductSummary)
                    .toList();
            return new ChatResponse(
                    store.name() + " (" + store.location() + ") has " + store.productCount() + " items ("
                            + store.inStockCount() + " in stock). Here are the highlights sorted by price:",
                    "local", List.of(store), storeProds,
                    List.of("Phone for " + shortName(store), "Hours for " + shortName(store), "Compare Basmati Rice")
            );
        }

        // 7. Price-range filter ("items under 60", "above 200")
        Double maxPrice = extractNumber(MAX_PRICE_PATTERN, rawMessage.toLowerCase(Locale.ROOT));
        Double minPrice = extractNumber(MIN_PRICE_PATTERN, rawMessage.toLowerCase(Locale.ROOT));
        if (maxPrice != null || minPrice != null) {
            List<ProductSummary> ranged = allProducts.stream()
                    .filter(p -> p.getPrice() != null)
                    .filter(p -> maxPrice == null || p.getPrice() <= maxPrice)
                    .filter(p -> minPrice == null || p.getPrice() >= minPrice)
                    .sorted(Comparator.comparing(Product::getPrice))
                    .limit(6)
                    .map(this::toProductSummary)
                    .toList();
            String label = maxPrice != null && minPrice != null
                    ? "between ₹" + fmt(minPrice) + " and ₹" + fmt(maxPrice)
                    : maxPrice != null ? "under ₹" + fmt(maxPrice) : "above ₹" + fmt(minPrice);
            if (ranged.isEmpty()) {
                return new ChatResponse(
                        "No grocery items found " + label + ". Try a wider price range!",
                        "local", List.of(), List.of(),
                        List.of("Items under ₹100", "Items above ₹150", "Show categories")
                );
            }
            return new ChatResponse(
                    "Found " + ranged.size() + " items " + label + ", starting from "
                            + ranged.get(0).name() + " at ₹" + fmt(ranged.get(0).price())
                            + " (" + ranged.get(0).shopName() + "):",
                    "local", List.of(), ranged,
                    List.of("Cheapest Basmati Rice", "Most expensive item", "Out of stock items")
            );
        }

        // 8. Most expensive / cheapest overall (when no specific product keyword is given)
        List<String> keywords = extractKeywords(lower);
        boolean asksMostExpensive = containsAny(lower, "most expensive", "expensive", "costliest", "priciest", "highest price");
        boolean asksCheapestOverall = containsAny(lower, "cheapest", "lowest price", "budget", "affordable") && keywords.isEmpty();

        if (asksMostExpensive && keywords.isEmpty()) {
            List<ProductSummary> top = allProducts.stream()
                    .filter(p -> p.getPrice() != null)
                    .sorted(Comparator.comparing(Product::getPrice).reversed())
                    .limit(4)
                    .map(this::toProductSummary)
                    .toList();
            ProductSummary topItem = top.get(0);
            return new ChatResponse(
                    "The highest-priced item is " + topItem.name() + " (" + topItem.unit() + ") at ₹"
                            + fmt(topItem.price()) + " at " + topItem.shopName() + ".",
                    "local", List.of(), top,
                    List.of("Cheapest items", "Items under ₹50", "Out of stock items")
            );
        }

        if (asksCheapestOverall) {
            List<ProductSummary> cheapest = allProducts.stream()
                    .filter(this::isAvailable)
                    .filter(p -> p.getPrice() != null)
                    .sorted(Comparator.comparing(Product::getPrice))
                    .limit(5)
                    .map(this::toProductSummary)
                    .toList();
            ProductSummary best = cheapest.get(0);
            return new ChatResponse(
                    "The lowest-priced in-stock item is " + best.name() + " (" + best.unit() + ") at ₹"
                            + fmt(best.price()) + " at " + best.shopName() + ".",
                    "local", List.of(), cheapest,
                    List.of("Most expensive item", "Items under ₹60", "Compare Basmati Rice")
            );
        }

        // 9. Specific store details (phone, address, hours, area)
        if (!matchedStores.isEmpty() && (asksStoreOnly || asksHours || asksPhone || asksAddress)) {
            return buildStoreReply(matchedStores, asksHours, asksPhone, asksAddress);
        }

        // 10. Category-name match (e.g., "dairy", "fruits", "beverages", "snacks", "household")
        String matchedCategory = detectCategory(lower);
        if (matchedCategory != null) {
            List<ProductSummary> catItems = allProducts.stream()
                    .filter(p -> matchedCategory.equalsIgnoreCase(p.getCategory()))
                    .sorted(Comparator.comparing((Product p) -> isAvailable(p) ? 0 : 1)
                            .thenComparing(p -> p.getPrice() != null ? p.getPrice() : Double.MAX_VALUE))
                    .limit(6)
                    .map(this::toProductSummary)
                    .toList();
            if (!catItems.isEmpty()) {
                ProductSummary cheapest = catItems.get(0);
                return new ChatResponse(
                        "Here are " + catItems.size() + " " + matchedCategory + " items (starting at ₹"
                                + fmt(cheapest.price()) + " for " + cheapest.name() + " at " + cheapest.shopName() + "):",
                        "local", List.of(), catItems,
                        List.of("Show categories", "Out of stock items", "Which stores are open now?")
                );
            }
        }

        // 11. Scored product search & price comparison (multi-keyword overlap beats single keyword!)
        List<ProductSummary> scoredProducts = searchProductsScored(keywords, allProducts);
        if (!scoredProducts.isEmpty()) {
            List<ProductSummary> inStockMatches = scoredProducts.stream()
                    .filter(p -> "Available".equalsIgnoreCase(p.availability()))
                    .toList();
            ProductSummary best = !inStockMatches.isEmpty() ? inStockMatches.get(0) : scoredProducts.get(0);

            String reply;
            if (inStockMatches.size() >= 2 && inStockMatches.get(0).name().equalsIgnoreCase(inStockMatches.get(1).name())) {
                ProductSummary highest = inStockMatches.stream()
                        .filter(p -> p.name().equalsIgnoreCase(best.name()))
                        .max(Comparator.comparing(ProductSummary::price))
                        .orElse(inStockMatches.get(1));
                double savings = highest.price() - best.price();
                if (savings > 0.01) {
                    reply = "Best price for " + best.name() + " is ₹" + fmt(best.price())
                            + " at " + best.shopName() + " — save ₹" + fmt(savings)
                            + " compared to " + highest.shopName() + " (₹" + fmt(highest.price()) + ").";
                } else {
                    reply = best.name() + " is ₹" + fmt(best.price()) + " at " + inStockMatches.size() + " stores.";
                }
            } else if (scoredProducts.size() == 1) {
                reply = best.name() + " (" + best.unit() + ") is ₹" + fmt(best.price())
                        + " at " + best.shopName() + " (" + best.location() + ") — currently " + best.availability() + ".";
            } else {
                reply = "Found " + scoredProducts.size() + " matching items. Best match: "
                        + best.name() + " at ₹" + fmt(best.price())
                        + " at " + best.shopName() + " (" + best.availability() + ").";
            }

            List<String> nextSuggestions = List.of(
                    "Phone for " + best.shopName().split("\\s+")[0],
                    "Items at " + best.shopName().split("\\s+")[0],
                    "Show categories",
                    "Which stores are open now?"
            );
            return new ChatResponse(reply, "local", List.of(), scoredProducts, nextSuggestions);
        }

        // 12. General store list / hours / contact when no specific store name/area matched
        if (asksStoreOnly || asksHours || asksPhone || asksAddress) {
            return buildStoreReply(allStores, asksHours, asksPhone, asksAddress);
        }

        // 13. Fallback for genuinely off-topic questions — reflect their question instead of repeating a canned line
        String snippet = rawMessage.length() > 45 ? rawMessage.substring(0, 45) + "..." : rawMessage;
        return new ChatResponse(
                "I only have live ShopFinder store and grocery data, so I can't answer \"" + snippet + "\". "
                        + "Try asking about a supermarket (e.g., FreshMart, GreenBasket, DailyNeeds, Coastal), "
                        + "opening hours, phone numbers, addresses, or a grocery item like milk, rice, eggs, or bread.",
                "local", List.of(), List.of(),
                List.of("Which stores are open now?", "Compare Basmati Rice", "Items under ₹60", "Show categories")
        );
    }

    private ChatResponse buildStoreReply(List<StoreSummary> stores, boolean asksHours, boolean asksPhone, boolean asksAddress) {
        if (stores.size() == 1) {
            StoreSummary s = stores.get(0);
            String shortN = shortName(s);
            if (asksPhone && !asksAddress && !asksHours) {
                return new ChatResponse(
                        "You can call " + s.name() + " (" + s.location() + ") at " + s.phone() + ".",
                        "local", List.of(s), List.of(),
                        List.of("Address of " + shortN, "Hours for " + shortN, "Items at " + shortN)
                );
            }
            if (asksAddress && !asksPhone && !asksHours) {
                return new ChatResponse(
                        s.name() + " is located at " + s.address() + ".",
                        "local", List.of(s), List.of(),
                        List.of("Phone for " + shortN, "Hours for " + shortN, "Items at " + shortN)
                );
            }
            if (asksHours && !asksPhone && !asksAddress) {
                return new ChatResponse(
                        s.name() + " (" + s.location() + ") is open " + s.openingHours() + ".",
                        "local", List.of(s), List.of(),
                        List.of("Phone for " + shortN, "Address of " + shortN, "Items at " + shortN)
                );
            }
            return new ChatResponse(
                    s.name() + " (" + s.location() + ")\n• Hours: " + s.openingHours()
                            + "\n• Address: " + s.address() + "\n• Phone: " + s.phone(),
                    "local", List.of(s), List.of(),
                    List.of("Items at " + shortN, "Compare Basmati Rice", "Which stores are open now?")
            );
        }

        if (asksHours && !asksPhone && !asksAddress) {
            String lines = stores.stream()
                    .map(s -> "• " + s.name() + ": " + s.openingHours())
                    .collect(Collectors.joining("\n"));
            return new ChatResponse(
                    "Opening hours for " + stores.size() + " supermarkets:\n" + lines,
                    "local", stores, List.of(),
                    List.of("Which stores are open now?", "Which store stays open latest?", "Which store opens earliest?")
            );
        }

        if (asksPhone && !asksAddress) {
            String lines = stores.stream()
                    .map(s -> "• " + s.name() + ": " + s.phone())
                    .collect(Collectors.joining("\n"));
            return new ChatResponse(
                    "Phone numbers for " + stores.size() + " supermarkets:\n" + lines,
                    "local", stores, List.of(),
                    List.of("Opening hours", "Stores in Edappally", "Stores in Kakkanad")
            );
        }

        if (asksAddress && !asksPhone) {
            String lines = stores.stream()
                    .map(s -> "• " + s.name() + ": " + s.address())
                    .collect(Collectors.joining("\n"));
            return new ChatResponse(
                    "Addresses for " + stores.size() + " supermarkets:\n" + lines,
                    "local", stores, List.of(),
                    List.of("Opening hours", "Phone for FreshMart", "Stores in Aluva")
            );
        }

        String names = stores.stream()
                .map(s -> s.name() + " (" + s.location() + ")")
                .collect(Collectors.joining(", "));
        return new ChatResponse(
                "I found " + stores.size() + " supermarkets: " + names + ".",
                "local", stores, List.of(),
                List.of("Which stores are open now?", "Which store stays open latest?", "Show categories", "Cheapest Basmati Rice")
        );
    }

    private List<StoreSummary> matchStores(String lower, List<StoreSummary> allStores) {
        List<StoreSummary> matched = new ArrayList<>();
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
            if (storeLoc.contains("mg road") && (lower.contains("mg road") || matchesRegex(lower, ".*\\bmg\\b.*"))) {
                locHit = true;
            }
            if (nameHit || locHit) {
                matched.add(store);
            }
        }
        return matched;
    }

    private List<ProductSummary> searchProductsScored(List<String> keywords, List<Product> allProducts) {
        if (keywords.isEmpty()) return List.of();

        record Scored(Product product, int score) {}
        List<Scored> matches = new ArrayList<>();
        for (Product p : allProducts) {
            String nameNorm = normalize(p.getName());
            String catNorm = normalize(p.getCategory());
            String shopNorm = normalize(p.getShopName());

            int score = 0;
            for (String kw : keywords) {
                String stem = stemWord(kw);
                if (nameNorm.contains(kw) || nameNorm.contains(stem)) {
                    score += 3;
                } else if (catNorm.contains(kw) || catNorm.contains(stem)) {
                    score += 2;
                } else if (shopNorm.contains(kw)) {
                    score += 1;
                }
            }
            if (score > 0) {
                matches.add(new Scored(p, score));
            }
        }

        if (matches.isEmpty()) return List.of();

        int maxScore = matches.stream().mapToInt(Scored::score).max().orElse(0);
        // Keep only the strongest keyword-matching tier when multi-word queries match specifically
        int minScore = maxScore >= 4 ? Math.max(3, maxScore - 1) : maxScore;

        return matches.stream()
                .filter(s -> s.score() >= minScore)
                .sorted(Comparator
                        .comparingInt(Scored::score).reversed()
                        .thenComparing(s -> isAvailable(s.product()) ? 0 : 1)
                        .thenComparing(s -> s.product().getPrice() != null ? s.product().getPrice() : Double.MAX_VALUE))
                .limit(6)
                .map(s -> toProductSummary(s.product()))
                .toList();
    }

    private String detectCategory(String lower) {
        for (String token : lower.split("\\s+")) {
            String mapped = CATEGORY_SYNONYMS.get(token);
            if (mapped != null) return mapped;
        }
        return null;
    }

    private List<String> extractKeywords(String lower) {
        return Arrays.stream(lower.split("\\s+"))
                .filter(t -> t.length() >= 3 && !STOP_WORDS.contains(t) && !t.matches("\\d+"))
                .distinct()
                .toList();
    }

    private String stemWord(String word) {
        if (word.endsWith("ies") && word.length() > 4) return word.substring(0, word.length() - 3) + "y";
        if (word.endsWith("es") && word.length() > 4) return word.substring(0, word.length() - 2);
        if (word.endsWith("s") && word.length() > 3) return word.substring(0, word.length() - 1);
        return word;
    }

    private Double extractNumber(Pattern pattern, String text) {
        Matcher m = pattern.matcher(text);
        if (m.find()) {
            try {
                return Double.parseDouble(m.group(1));
            } catch (NumberFormatException ignored) {
                return null;
            }
        }
        return null;
    }

    private String activeMode() {
        if (geminiApiKey != null && !geminiApiKey.isBlank()) return "gemini";
        if (openaiApiKey != null && !openaiApiKey.isBlank()) return "openai";
        return "local";
    }

    private StoreSummary toStoreSummary(Shopkeeper s, List<Product> shopProducts) {
        long inStock = shopProducts.stream().filter(this::isAvailable).count();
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

    private boolean isAvailable(Product p) {
        return "Available".equalsIgnoreCase(p.getAvailability() == null ? "Available" : p.getAvailability());
    }

    private String shortName(StoreSummary s) {
        return s.name() == null ? "Store" : s.name().split("\\s+")[0];
    }

    private String fmt(Double value) {
        if (value == null) return "0.00";
        return String.format(Locale.ROOT, "%.2f", value);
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
                    contents.add(Map.of("role", role, "parts", List.of(Map.of("text", hm.getText().trim()))));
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

    private boolean matchesRegex(String text, String regex) {
        return text.matches(regex);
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
}
