package com.vivek.smartLocalVersion2.repository;

import com.vivek.smartLocalVersion2.model.Shop;
import com.vivek.smartLocalVersion2.model.ShopType;
import com.vivek.smartLocalVersion2.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShopRepository extends JpaRepository<Shop, Long> {
    Optional<Shop> findByOwner(User owner);
    List<Shop> findByShopTypeAndVerifiedTrue(ShopType shopType);
}