package com.vivek.smartLocalVersion2.dto;

import com.vivek.smartLocalVersion2.model.UnitType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public class ProductDTOs {
    public record ProductCreateRequest(
            @NotBlank String name,
            String category,
            String description,
            String imageUrl,
            @NotNull @Positive BigDecimal basePrice,
            @NotNull UnitType baseUnit,
            @NotNull @Positive BigDecimal baseQuantity,
            @NotNull @Positive BigDecimal stockAvailable,
            @NotNull @Positive BigDecimal minOrderQuantity,
            boolean supportsCustomQuantity
    ) {}

    public record PriceCalculationRequest(
            @NotNull Long productId,
            @NotNull @Positive BigDecimal requestedQuantity,
            @NotNull UnitType requestedUnit
    ) {}

    public record PriceCalculationResponse(
            Long productId,
            String productName,
            BigDecimal requestedQuantity,
            UnitType requestedUnit,
            BigDecimal calculatedPrice
    ) {}
}