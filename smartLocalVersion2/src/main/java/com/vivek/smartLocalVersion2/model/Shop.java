package com.vivek.smartLocalVersion2.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "shops")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false)
    private String shopName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ShopType shopType;

    private String address;
    private Double latitude;
    private Double longitude;

    @Builder.Default
    private boolean verified = true;

    @Builder.Default
    private boolean activeSubscription = true;

    public Shop(User owner, String shopName, ShopType shopType, String address, Double latitude, Double longitude) {
        this.owner = owner;
        this.shopName = shopName;
        this.shopType = shopType;
        this.address = address;
        this.latitude = latitude;
        this.longitude = longitude;
        this.verified = true;
        this.activeSubscription = true;
    }

    public boolean hasActiveSubscription() {
        return activeSubscription;
    }
}