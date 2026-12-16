package com.vivek.smartLocalVersion2.config;

import com.vivek.smartLocalVersion2.model.*;
import com.vivek.smartLocalVersion2.repository.ProductRepository;
import com.vivek.smartLocalVersion2.repository.ShopRepository;
import com.vivek.smartLocalVersion2.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, ShopRepository shopRepository,
                           ProductRepository productRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Seed Customer
        if (!userRepository.existsByEmail("customer@smartmarket.com")) {
            User customer = new User(
                    "customer@smartmarket.com",
                    "9876543210",
                    passwordEncoder.encode("pass123"),
                    "Vivek Customer",
                    Role.ROLE_CUSTOMER
            );
            userRepository.save(customer);
        }

        // 2. Seed Retailer & Shop + Retail Products
        if (!userRepository.existsByEmail("retailer@smartmarket.com")) {
            User retailer = new User(
                    "retailer@smartmarket.com",
                    "9876543211",
                    passwordEncoder.encode("pass123"),
                    "Ramesh Store Owner",
                    Role.ROLE_RETAILER
            );
            userRepository.save(retailer);

            Shop retailShop = new Shop(
                    retailer,
                    "Apsara General Provision Store",
                    ShopType.RETAIL,
                    "12th Cross, Indiranagar, Bengaluru",
                    12.9719,
                    77.6412
            );
            shopRepository.save(retailShop);

            Product wheatAtta = new Product();
            wheatAtta.setShop(retailShop);
            wheatAtta.setName("Chakki Fresh Wheat Atta");
            wheatAtta.setCategory("Flour & Atta");
            wheatAtta.setDescription("100% whole wheat stone ground flour");
            wheatAtta.setBasePrice(new BigDecimal("45.00"));
            wheatAtta.setBaseUnit(UnitType.KG);
            wheatAtta.setBaseQuantity(new BigDecimal("1"));
            wheatAtta.setMinOrderQuantity(new BigDecimal("0.5"));
            wheatAtta.setStockAvailable(new BigDecimal("100"));
            wheatAtta.setSupportsCustomQuantity(true);
            productRepository.save(wheatAtta);

            Product rice = new Product();
            rice.setShop(retailShop);
            rice.setName("Basmati Rice (Loose)");
            rice.setCategory("Grains");
            rice.setDescription("Finest long grain basmati rice. Buy exactly what you need.");
            rice.setBaseQuantity(new BigDecimal("1"));
            rice.setBaseUnit(UnitType.KG);
            rice.setBasePrice(new BigDecimal("120.00"));
            rice.setMinOrderQuantity(new BigDecimal("0.1"));
            rice.setStockAvailable(new BigDecimal("500"));
            rice.setSupportsCustomQuantity(true);
            productRepository.save(rice);

            Product oil = new Product();
            oil.setShop(retailShop);
            oil.setName("Cold Pressed Sunflower Oil");
            oil.setCategory("Cooking Oils");
            oil.setDescription("Pure unrefined sunflower oil.");
            oil.setBaseQuantity(new BigDecimal("1"));
            oil.setBaseUnit(UnitType.LITRE);
            oil.setBasePrice(new BigDecimal("180.00"));
            oil.setMinOrderQuantity(new BigDecimal("0.25"));
            oil.setStockAvailable(new BigDecimal("200"));
            oil.setSupportsCustomQuantity(true);
            productRepository.save(oil);
        }

        // 3. Seed Wholesaler & Shop + Wholesale Product
        if (!userRepository.existsByEmail("wholesaler@smartmarket.com")) {
            User wholesaler = new User(
                    "wholesaler@smartmarket.com",
                    "9876543212",
                    passwordEncoder.encode("pass123"),
                    "Gupta Wholesale Traders",
                    Role.ROLE_WHOLESALER
            );
            userRepository.save(wholesaler);

            Shop wholesaleShop = new Shop(
                    wholesaler,
                    "Gupta Agro Bulk Mandi",
                    ShopType.WHOLESALE,
                    "APMC Yard, Yeshwanthpur, Bengaluru",
                    13.0234,
                    77.5501
            );
            shopRepository.save(wholesaleShop);

            Product bulkSugar = new Product();
            bulkSugar.setShop(wholesaleShop);
            bulkSugar.setName("Premium White Sugar Sack");
            bulkSugar.setCategory("Bulk Commodities");
            bulkSugar.setDescription("Refined commercial sugar sacks.");
            bulkSugar.setBaseQuantity(new BigDecimal("50"));
            bulkSugar.setBaseUnit(UnitType.KG);
            bulkSugar.setBasePrice(new BigDecimal("2100.00"));
            bulkSugar.setMinOrderQuantity(new BigDecimal("50"));
            bulkSugar.setStockAvailable(new BigDecimal("2500"));
            bulkSugar.setSupportsCustomQuantity(false);
            productRepository.save(bulkSugar);
        }
    }
}