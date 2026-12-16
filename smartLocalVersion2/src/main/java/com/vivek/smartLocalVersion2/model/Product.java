package com.vivek.smartLocalVersion2.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "shop_id", nullable = false)
    @JsonIgnoreProperties({"owner", "hibernateLazyInitializer", "handler"})
    private Shop shop;

    @Column(nullable = false)
    private String name;

    private String category;
    private String description;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal basePrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UnitType baseUnit;

    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal baseQuantity; // e.g. 1 (KG) or 500 (GRAM)

    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal stockAvailable;

    @Column(nullable = false, precision = 12, scale = 3)
    private BigDecimal minOrderQuantity;

    @Builder.Default
    private boolean supportsCustomQuantity = true;

    @Version
    private Long version; // Optimistic locking for concurrent order protection
}