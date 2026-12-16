package com.vivek.smartLocalVersion2.controller;

import com.vivek.smartLocalVersion2.dto.ShopDTOs.*;
import com.vivek.smartLocalVersion2.model.Shop;
import com.vivek.smartLocalVersion2.model.ShopType;
import com.vivek.smartLocalVersion2.model.User;
import com.vivek.smartLocalVersion2.repository.ShopRepository;
import com.vivek.smartLocalVersion2.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/shops")
public class ShopController {

    private final ShopRepository shopRepository;
    private final UserRepository userRepository;

    public ShopController(ShopRepository shopRepository, UserRepository userRepository) {
        this.shopRepository = shopRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('RETAILER', 'WHOLESALER')")
    public ResponseEntity<?> registerShop(@Valid @RequestBody ShopCreateRequest req, Authentication auth) {
        User owner = userRepository.findByEmail(auth.getName()).orElseThrow();
        if (shopRepository.findByOwner(owner).isPresent()) {
            return ResponseEntity.badRequest().body("Owner already has a registered shop.");
        }

        Shop shop = new Shop(owner, req.shopName(), req.shopType(), req.address(), req.latitude(), req.longitude());
        Shop saved = shopRepository.save(shop);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/public")
    public ResponseEntity<List<ShopResponse>> getNearbyShops(
            @RequestParam ShopType type,
            @RequestParam(required = false, defaultValue = "12.9716") Double lat,
            @RequestParam(required = false, defaultValue = "77.5946") Double lng) {

        List<Shop> shops = shopRepository.findByShopTypeAndVerifiedTrue(type);

        // Calculate Haversine distance safely
        List<ShopResponse> responses = shops.stream().map(s -> {
            Double shopLat = s.getLatitude();
            Double shopLng = s.getLongitude();
            double distance = (shopLat != null && shopLng != null)
                    ? calculateDistanceKm(lat, lng, shopLat, shopLng)
                    : 0.0;
            return new ShopResponse(s.getId(), s.getShopName(), s.getShopType(), s.getAddress(), distance);
        }).collect(Collectors.toList());

        return ResponseEntity.ok(responses);
    }

    private double calculateDistanceKm(Double lat1, Double lon1, Double lat2, Double lon2) {
        if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return 0.0;
        final int R = 6371; // Earth radius in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round((R * c) * 100.0) / 100.0;
    }
}