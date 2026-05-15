package com.example.omniorderx.repository;

import com.example.omniorderx.model.RefundRef;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RefundRefRepository extends JpaRepository<RefundRef, Long> {
    List<RefundRef> findByReturnId(Long returnId);
}
