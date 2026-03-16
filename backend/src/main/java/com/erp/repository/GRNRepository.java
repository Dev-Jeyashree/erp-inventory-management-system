package com.erp.repository;

import com.erp.model.GRN;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GRNRepository extends JpaRepository<GRN, Long> {
    List<GRN> findByPurchaseOrderId(Long purchaseOrderId);
    Page<GRN> findAll(Pageable pageable);
}
