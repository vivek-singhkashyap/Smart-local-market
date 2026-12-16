package com.vivek.smartLocalVersion2.controller;

import com.vivek.smartLocalVersion2.dto.OrderDTOs.*;
import com.vivek.smartLocalVersion2.model.OrderStatus;
import com.vivek.smartLocalVersion2.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<OrderResponse> checkout(@Valid @RequestBody CheckoutRequest request, Authentication auth) {
        return ResponseEntity.ok(orderService.createOrder(auth.getName(), request));
    }

    @GetMapping("/my-orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<OrderResponse>> getMyOrders(Authentication auth) {
        return ResponseEntity.ok(orderService.getCustomerOrders(auth.getName()));
    }

    @GetMapping("/shop/{shopId}")
    @PreAuthorize("hasAnyRole('RETAILER', 'WHOLESALER')")
    public ResponseEntity<List<OrderResponse>> getShopOrders(@PathVariable Long shopId) {
        return ResponseEntity.ok(orderService.getShopOrders(shopId));
    }

    @PatchMapping("/{orderId}/status")
    @PreAuthorize("hasAnyRole('RETAILER', 'WHOLESALER', 'CUSTOMER', 'ADMIN')")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus status,
            Authentication auth) {
        return ResponseEntity.ok(orderService.updateStatus(orderId, status, auth.getName()));
    }
}