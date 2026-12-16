package com.vivek.smartLocalVersion2.dto;

import com.vivek.smartLocalVersion2.model.FulfillmentType;
import com.vivek.smartLocalVersion2.model.OrderStatus;
import com.vivek.smartLocalVersion2.model.UnitType;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public class OrderDTOs {
    public record CartItemRequest(
            @NotNull Long productId,
            @NotNull BigDecimal quantity,
            @NotNull UnitType unit
    ) {}

    public record CheckoutRequest(
            @NotNull Long shopId,
            @NotEmpty List<CartItemRequest> items,
            @NotNull FulfillmentType fulfillmentType,
            String deliveryAddress
    ) {}

    public record OrderItemResponse(
            Long id,
            String productName,
            BigDecimal quantity,
            UnitType unit,
            BigDecimal totalPrice
    ) {}

    public record OrderResponse(
            Long id,
            String customerName,
            String customerPhone,
            String shopName,
            OrderStatus status,
            FulfillmentType fulfillmentType,
            String deliveryAddress,
            BigDecimal subtotal,
            BigDecimal deliveryCharge,
            BigDecimal finalAmount,
            String createdAt,
            List<OrderItemResponse> items
    ) {}
}