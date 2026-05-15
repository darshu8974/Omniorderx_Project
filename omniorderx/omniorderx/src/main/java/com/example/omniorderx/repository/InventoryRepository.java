package com.example.omniorderx.repository;

import com.example.omniorderx.model.InventoryModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<InventoryModel, Long> {
    List<InventoryModel> findBySku(String sku);
    Optional<InventoryModel> findBySkuAndLocationId(String sku, Long locationId);
}
