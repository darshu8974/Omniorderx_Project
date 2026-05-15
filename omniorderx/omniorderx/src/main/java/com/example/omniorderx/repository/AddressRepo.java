package com.example.omniorderx.repository;

import com.example.omniorderx.model.AddressModel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AddressRepo extends JpaRepository<AddressModel, Long> {
    List<AddressModel> findByOrderHeader_OrderId(Long orderId);
}
