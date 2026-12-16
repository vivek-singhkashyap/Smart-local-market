package com.vivek.smartLocalVersion2.controller;

import com.vivek.smartLocalVersion2.dto.ProductDTOs.*;
import com.vivek.smartLocalVersion2.model.Product;
import com.vivek.smartLocalVersion2.model.Shop;
import com.vivek.smartLocalVersion2.repository.ProductRepository;
import com.vivek.smartLocalVersion2.repository.ShopRepository;
import com.vivek.smartLocalVersion2.service.PricingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final ShopRepository shopRepository;
    private final PricingService pricingService;

    public ProductController(ProductRepository productRepository, ShopRepository shopRepository, PricingService pricingService) {
        this.productRepository = productRepository;
        this.shopRepository = shopRepository;
        this.pricingService = pricingService;
    }

    @GetMapping("/shop/{shopId}")
    public ResponseEntity<List<Product>> getProductsByShop(@PathVariable Long shopId) {
        return ResponseEntity.ok(productRepository.findByShopId(shopId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('RETAILER', 'WHOLESALER')")
    public ResponseEntity<?> addProduct(@Valid @RequestBody ProductCreateRequest req, Authentication auth) {
        Shop shop = shopRepository.findAll().stream()
                .filter(s -> s.getOwner().getEmail().equals(auth.getName()))
                .findFirst().orElseThrow(() -> new RuntimeException("No shop registered for this user"));

        Product product = new Product();
        product.setShop(shop);
        product.setName(req.name());
        product.setCategory(req.category());
        product.setDescription(req.description());
        product.setImageUrl(req.imageUrl());
        product.setBasePrice(req.basePrice());
        product.setBaseUnit(req.baseUnit());
        product.setBaseQuantity(req.baseQuantity());
        product.setStockAvailable(req.stockAvailable());
        product.setMinOrderQuantity(req.minOrderQuantity());
        product.setSupportsCustomQuantity(req.supportsCustomQuantity());

        return ResponseEntity.ok(productRepository.save(product));
    }

    @PostMapping("/calculate-price")
    public ResponseEntity<PriceCalculationResponse> calculatePrice(@Valid @RequestBody PriceCalculationRequest req) {
        Product product = productRepository.findById(req.productId()).orElseThrow();
        BigDecimal price = pricingService.calculatePrice(product, req.requestedQuantity(), req.requestedUnit());
        return ResponseEntity.ok(new PriceCalculationResponse(product.getId(), product.getName(), req.requestedQuantity(), req.requestedUnit(), price));
    }

    @PutMapping("/{productId}")
    @PreAuthorize("hasAnyRole('RETAILER', 'WHOLESALER')")
    public ResponseEntity<?> updateProduct(
            @PathVariable Long productId,
            @Valid @RequestBody ProductCreateRequest req,
            Authentication auth) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

        if (!product.getShop().getOwner().getEmail().equals(auth.getName())) {
            return ResponseEntity.status(403).body("You do not own this product's shop.");
        }

        product.setName(req.name());
        product.setCategory(req.category());
        product.setDescription(req.description());
        product.setImageUrl(req.imageUrl());
        product.setBasePrice(req.basePrice());
        product.setBaseUnit(req.baseUnit());
        product.setBaseQuantity(req.baseQuantity());
        product.setStockAvailable(req.stockAvailable());
        product.setMinOrderQuantity(req.minOrderQuantity());
        product.setSupportsCustomQuantity(req.supportsCustomQuantity());

        return ResponseEntity.ok(productRepository.save(product));
    }

    @DeleteMapping("/{productId}")
    @PreAuthorize("hasAnyRole('RETAILER', 'WHOLESALER')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long productId, Authentication auth) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found: " + productId));

        if (!product.getShop().getOwner().getEmail().equals(auth.getName())) {
            return ResponseEntity.status(403).body("You do not own this product's shop.");
        }

        productRepository.delete(product);
        return ResponseEntity.ok("Product deleted successfully.");
    }
}