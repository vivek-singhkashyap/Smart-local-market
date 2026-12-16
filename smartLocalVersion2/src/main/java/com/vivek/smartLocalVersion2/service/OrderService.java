package com.vivek.smartLocalVersion2.service;

import com.vivek.smartLocalVersion2.dto.OrderDTOs.*;
import com.vivek.smartLocalVersion2.model.*;
import com.vivek.smartLocalVersion2.repository.OrderRepository;
import com.vivek.smartLocalVersion2.repository.ProductRepository;
import com.vivek.smartLocalVersion2.repository.ShopRepository;
import com.vivek.smartLocalVersion2.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ShopRepository shopRepository;
    private final UserRepository userRepository;
    private final PricingService pricingService;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
                        ShopRepository shopRepository, UserRepository userRepository,
                        PricingService pricingService) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.shopRepository = shopRepository;
        this.userRepository = userRepository;
        this.pricingService = pricingService;
    }

    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public OrderResponse createOrder(String customerEmail, CheckoutRequest request) {
        User customer = userRepository.findByEmail(customerEmail)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        Shop shop = shopRepository.findById(request.shopId())
                .orElseThrow(() -> new RuntimeException("Shop not found"));

        if (!shop.hasActiveSubscription()) {
            throw new IllegalStateException("Shop is currently inactive or subscription expired.");
        }

        BigDecimal subtotal = BigDecimal.ZERO;
        Order order = new Order();
        order.setCustomer(customer);
        order.setShop(shop);
        order.setFulfillmentType(request.fulfillmentType());
        order.setDeliveryAddress(request.deliveryAddress());
        order.setStatus(OrderStatus.ORDER_PLACED);

        for (CartItemRequest itemReq : request.items()) {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemReq.productId()));

            if (!product.getShop().getId().equals(shop.getId())) {
                throw new IllegalArgumentException("All products in an order must be from the same shop.");
            }

            BigDecimal itemPrice = pricingService.calculatePrice(product, itemReq.quantity(), itemReq.unit());

            // Deduct Stock
            BigDecimal requestedInBase = itemReq.quantity().multiply(itemReq.unit().getConversionFactorToBase());
            BigDecimal stockInBase = product.getStockAvailable().multiply(product.getBaseUnit().getConversionFactorToBase());

            if (stockInBase.compareTo(requestedInBase) < 0) {
                throw new IllegalStateException("Insufficient stock for product: " + product.getName());
            }

            BigDecimal remainingInBase = stockInBase.subtract(requestedInBase);
            product.setStockAvailable(remainingInBase.divide(product.getBaseUnit().getConversionFactorToBase(), 3, RoundingMode.HALF_UP));
            productRepository.save(product);

            OrderItem orderItem = new OrderItem(product, itemReq.quantity(), itemReq.unit(), product.getBasePrice(), itemPrice);
            order.addItem(orderItem);
            subtotal = subtotal.add(itemPrice);
        }

        BigDecimal deliveryFee = request.fulfillmentType() == FulfillmentType.DELIVERY ? new BigDecimal("40.00") : BigDecimal.ZERO;
        order.setSubtotal(subtotal);
        order.setDeliveryCharge(deliveryFee);
        order.setFinalAmount(subtotal.add(deliveryFee));

        Order saved = orderRepository.save(order);
        return mapToResponse(saved);
    }

    @Transactional
    public OrderResponse updateStatus(Long orderId, OrderStatus newStatus, String userEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Validation: Verify state machine transitions
        validateTransition(order.getStatus(), newStatus, user.getRole(), order.getFulfillmentType());

        order.setStatus(newStatus);
        return mapToResponse(orderRepository.save(order));
    }

    private void validateTransition(OrderStatus current, OrderStatus next, Role role, FulfillmentType fulfillment) {
        if (role == Role.ROLE_ADMIN) return;

        if (role == Role.ROLE_RETAILER || role == Role.ROLE_WHOLESALER) {
            if (current == OrderStatus.ORDER_PLACED && next == OrderStatus.ORDER_ACCEPTED) return;
            if (current == OrderStatus.ORDER_ACCEPTED && next == OrderStatus.ORDER_BEING_PREPARED) return;
            if (current == OrderStatus.ORDER_BEING_PREPARED && next == OrderStatus.ORDER_PACKED) return;
            if (current == OrderStatus.ORDER_PACKED) {
                if (fulfillment == FulfillmentType.SELF_PICKUP && next == OrderStatus.READY_FOR_PICKUP) return;
                if (fulfillment == FulfillmentType.DELIVERY && next == OrderStatus.OUT_FOR_DELIVERY) return;
            }
            if ((current == OrderStatus.READY_FOR_PICKUP || current == OrderStatus.OUT_FOR_DELIVERY) && next == OrderStatus.COMPLETED) return;
        }

        if (role == Role.ROLE_CUSTOMER && next == OrderStatus.CANCELLED && current == OrderStatus.ORDER_PLACED) {
            return;
        }

        throw new IllegalStateException("Invalid status transition from " + current + " to " + next);
    }

    public List<OrderResponse> getCustomerOrders(String customerEmail) {
        User user = userRepository.findByEmail(customerEmail).orElseThrow();
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<OrderResponse> getShopOrders(Long shopId) {
        return orderRepository.findByShopIdOrderByCreatedAtDesc(shopId)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private OrderResponse mapToResponse(Order order) {
        List<OrderItemResponse> itemDTOs = order.getItems().stream().map(i ->
                new OrderItemResponse(i.getId(), i.getProduct().getName(), i.getQuantity(), i.getUnit(), i.getTotalPrice())
        ).collect(Collectors.toList());

        return new OrderResponse(
                order.getId(),
                order.getCustomer().getFullName(),
                order.getCustomer().getMobileNumber(),
                order.getShop().getShopName(),
                order.getStatus(),
                order.getFulfillmentType(),
                order.getDeliveryAddress(),
                order.getSubtotal(),
                order.getDeliveryCharge(),
                order.getFinalAmount(),
                order.getCreatedAt().toString(),
                itemDTOs
        );
    }
}