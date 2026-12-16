package com.vivek.smartLocalVersion2.dto;

import com.vivek.smartLocalVersion2.model.ShopType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class ShopDTOs {
    public record ShopCreateRequest(
            @NotBlank String shopName,
            @NotNull ShopType shopType,
            @NotBlank String address,
            Double latitude,
            Double longitude
    ) {}

    public record ShopResponse(
            Long id,
            String shopName,
            ShopType shopType,
            String address,
            Double distanceKm
    ) {}
}