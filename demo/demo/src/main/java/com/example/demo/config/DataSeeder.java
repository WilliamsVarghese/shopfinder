package com.example.demo.config;

import com.example.demo.model.Login;
import com.example.demo.model.Product;
import com.example.demo.model.Shopkeeper;
import com.example.demo.repository.LoginRepository;
import com.example.demo.repository.ProductRepository;
import com.example.demo.repository.ShopkeeperRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds initial supermarket/grocery shops, demo accounts, and products when empty.
 */
@Component
public class DataSeeder implements ApplicationRunner {

    private final LoginRepository loginRepository;
    private final ShopkeeperRepository shopkeeperRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(LoginRepository loginRepository,
                      ShopkeeperRepository shopkeeperRepository,
                      ProductRepository productRepository,
                      PasswordEncoder passwordEncoder) {
        this.loginRepository = loginRepository;
        this.shopkeeperRepository = shopkeeperRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        seedDemoAccounts();
        if (shopkeeperRepository.count() == 0) {
            seedShopkeepers();
        }
        if (productRepository.count() == 0) {
            seedProducts();
        }
    }

    private void seedDemoAccounts() {
        createAccountIfMissing("customer", "Aarav Menon", "USER", null,
                "Ernakulam", "14 Marine Drive, Kochi", "9876500001", "customer@shopfinder.demo");

        createAccountIfMissing("freshmart", "Rohan Nair", "SHOPKEEPER", "FreshMart Supermarket",
                "Edappally, Kochi", "42 NH Bypass, Edappally, Kochi", "9847011223", "freshmart@shopfinder.demo");

        createAccountIfMissing("greenbasket", "Meera Thomas", "SHOPKEEPER", "GreenBasket Organics",
                "Kakkanad, Kochi", "18 Infopark Road, Kakkanad, Kochi", "9847022334", "greenbasket@shopfinder.demo");

        createAccountIfMissing("dailyneeds", "Vikram Pillai", "SHOPKEEPER", "DailyNeeds Hypermarket",
                "MG Road, Kochi", "210 MG Road, Ernakulam, Kochi", "9847033445", "dailyneeds@shopfinder.demo");

        createAccountIfMissing("coastalgrocers", "Ananya Joseph", "SHOPKEEPER", "Coastal Grocers & Dairy",
                "Aluva, Kochi", "9 Bank Junction, Aluva, Kochi", "9847044556", "coastal@shopfinder.demo");
    }

    private void createAccountIfMissing(String username, String name, String role, String shopName,
                                        String location, String address, String phone, String email) {
        if (loginRepository.findByUsername(username) != null) {
            return;
        }
        Login account = new Login();
        account.setUsername(username);
        account.setPassword(passwordEncoder.encode("demo123"));
        account.setRole(role);
        account.setStatus("ACTIVE");
        account.setName(name);
        account.setShopName(shopName);
        account.setLocation(location);
        account.setAddress(address);
        account.setPhone(phone);
        account.setEmail(email);
        loginRepository.save(account);
    }

    private void seedShopkeepers() {
        List<Shopkeeper> shops = List.of(
                new Shopkeeper("freshmart", "FreshMart Supermarket",
                        "42 NH Bypass, Edappally, Kochi", "9847011223", "Edappally, Kochi",
                        "8:00 AM - 10:00 PM", "Neighborhood supermarket with daily fresh produce & staples"),
                new Shopkeeper("greenbasket", "GreenBasket Organics",
                        "18 Infopark Road, Kakkanad, Kochi", "9847022334", "Kakkanad, Kochi",
                        "7:30 AM - 9:30 PM", "Organic fruits, farm dairy, and cold-pressed pantry essentials"),
                new Shopkeeper("dailyneeds", "DailyNeeds Hypermarket",
                        "210 MG Road, Ernakulam, Kochi", "9847033445", "MG Road, Kochi",
                        "7:00 AM - 11:00 PM", "One-stop grocery, beverages, snacks, and household supplies"),
                new Shopkeeper("coastalgrocers", "Coastal Grocers & Dairy",
                        "9 Bank Junction, Aluva, Kochi", "9847044556", "Aluva, Kochi",
                        "6:30 AM - 9:30 PM", "Early-morning dairy, bakery, and Kerala rice & spice staples")
        );
        shopkeeperRepository.saveAll(shops);
    }

    private void seedProducts() {
        List<Product> products = List.of(
                // FreshMart Supermarket (Edappally, Kochi)
                new Product("India Gate Basmati Rice", 145.00, "Available", "FreshMart Supermarket", "freshmart", "Grains & Staples", "1 kg", "Edappally, Kochi"),
                new Product("Fresh Whole Milk", 56.00, "Available", "FreshMart Supermarket", "freshmart", "Dairy & Bakery", "1 L", "Edappally, Kochi"),
                new Product("Robusta Bananas", 48.00, "Available", "FreshMart Supermarket", "freshmart", "Fruits & Vegetables", "1 kg", "Edappally, Kochi"),
                new Product("Red Onions", 42.00, "Available", "FreshMart Supermarket", "freshmart", "Fruits & Vegetables", "1 kg", "Edappally, Kochi"),
                new Product("Whole Wheat Bread", 45.00, "Available", "FreshMart Supermarket", "freshmart", "Dairy & Bakery", "400 g", "Edappally, Kochi"),
                new Product("Farm Fresh Brown Eggs", 92.00, "Available", "FreshMart Supermarket", "freshmart", "Dairy & Bakery", "12 pcs", "Edappally, Kochi"),
                new Product("Cold-Pressed Coconut Oil", 265.00, "Available", "FreshMart Supermarket", "freshmart", "Grains & Staples", "1 L", "Edappally, Kochi"),
                new Product("Arabica Filter Coffee", 210.00, "Out of Stock", "FreshMart Supermarket", "freshmart", "Beverages", "250 g", "Edappally, Kochi"),

                // GreenBasket Organics (Kakkanad, Kochi)
                new Product("Organic Red Tomatoes", 58.00, "Available", "GreenBasket Organics", "greenbasket", "Fruits & Vegetables", "1 kg", "Kakkanad, Kochi"),
                new Product("Organic Robusta Bananas", 64.00, "Available", "GreenBasket Organics", "greenbasket", "Fruits & Vegetables", "1 kg", "Kakkanad, Kochi"),
                new Product("A2 Cow Milk", 78.00, "Available", "GreenBasket Organics", "greenbasket", "Dairy & Bakery", "1 L", "Kakkanad, Kochi"),
                new Product("Multigrain Sourdough Loaf", 95.00, "Available", "GreenBasket Organics", "greenbasket", "Dairy & Bakery", "450 g", "Kakkanad, Kochi"),
                new Product("India Gate Basmati Rice", 159.00, "Available", "GreenBasket Organics", "greenbasket", "Grains & Staples", "1 kg", "Kakkanad, Kochi"),
                new Product("Wayanad Green Tea", 185.00, "Available", "GreenBasket Organics", "greenbasket", "Beverages", "100 g", "Kakkanad, Kochi"),
                new Product("Roasted Cashew Nuts", 340.00, "Out of Stock", "GreenBasket Organics", "greenbasket", "Snacks", "250 g", "Kakkanad, Kochi"),

                // DailyNeeds Hypermarket (MG Road, Kochi)
                new Product("India Gate Basmati Rice", 138.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Grains & Staples", "1 kg", "MG Road, Kochi"),
                new Product("Toor Dal Premium", 162.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Grains & Staples", "1 kg", "MG Road, Kochi"),
                new Product("Fresh Whole Milk", 54.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Dairy & Bakery", "1 L", "MG Road, Kochi"),
                new Product("Farm Fresh Brown Eggs", 86.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Dairy & Bakery", "12 pcs", "MG Road, Kochi"),
                new Product("Arabica Filter Coffee", 198.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Beverages", "250 g", "MG Road, Kochi"),
                new Product("Classic Salted Potato Chips", 30.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Snacks", "90 g", "MG Road, Kochi"),
                new Product("Liquid Dishwash Gel", 115.00, "Available", "DailyNeeds Hypermarket", "dailyneeds", "Household", "500 ml", "MG Road, Kochi"),

                // Coastal Grocers & Dairy (Aluva, Kochi)
                new Product("Kerala Matta Rice", 68.00, "Available", "Coastal Grocers & Dairy", "coastalgrocers", "Grains & Staples", "1 kg", "Aluva, Kochi"),
                new Product("Whole Wheat Bread", 40.00, "Available", "Coastal Grocers & Dairy", "coastalgrocers", "Dairy & Bakery", "400 g", "Aluva, Kochi"),
                new Product("Fresh Curd Cup", 32.00, "Available", "Coastal Grocers & Dairy", "coastalgrocers", "Dairy & Bakery", "400 g", "Aluva, Kochi"),
                new Product("Red Onions", 39.00, "Available", "Coastal Grocers & Dairy", "coastalgrocers", "Fruits & Vegetables", "1 kg", "Aluva, Kochi"),
                new Product("Malabar Banana Chips", 110.00, "Available", "Coastal Grocers & Dairy", "coastalgrocers", "Snacks", "250 g", "Aluva, Kochi"),
                new Product("Laundry Detergent Powder", 128.00, "Out of Stock", "Coastal Grocers & Dairy", "coastalgrocers", "Household", "1 kg", "Aluva, Kochi")
        );
        productRepository.saveAll(products);
    }
}
