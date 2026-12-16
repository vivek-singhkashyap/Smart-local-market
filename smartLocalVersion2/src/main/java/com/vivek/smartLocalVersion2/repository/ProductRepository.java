package com.vivek.smartLocalVersion2.repository;

import com.vivek.smartLocalVersion2.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByShopId(Long shopId);
    List<Product> findByNameContainingIgnoreCase(String keyword);
}