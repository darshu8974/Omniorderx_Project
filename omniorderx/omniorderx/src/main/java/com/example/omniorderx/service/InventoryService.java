package com.example.omniorderx.service;

import com.example.omniorderx.model.InventoryModel;
import com.example.omniorderx.repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class InventoryService {

    @Autowired
    private InventoryRepository inventoryRepository;

    public InventoryModel create(InventoryModel inventory) {
        if (inventory.getAvailableQty() == null) inventory.setAvailableQty(0);
        if (inventory.getReservedQty() == null) inventory.setReservedQty(0);
        return inventoryRepository.save(inventory);
    }

    public List<InventoryModel> getAll() {
        return inventoryRepository.findAll();
    }

    public Optional<InventoryModel> getById(Long id) {
        return inventoryRepository.findById(id);
    }

    public List<InventoryModel> getBySku(String sku) {
        return inventoryRepository.findBySku(sku);
    }

    public InventoryModel update(Long id, InventoryModel details) {
        InventoryModel inventory = inventoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inventory not found with id: " + id));
        inventory.setSku(details.getSku());
        inventory.setLocationId(details.getLocationId());
        inventory.setAvailableQty(details.getAvailableQty());
        inventory.setReservedQty(details.getReservedQty());
        return inventoryRepository.save(inventory);
    }

    public void delete(Long id) {
        inventoryRepository.deleteById(id);
    }
}
