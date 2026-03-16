package com.erp.repository;

import com.erp.model.PurchaseOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    Page<PurchaseOrder> findByStatus(PurchaseOrder.OrderStatus status, Pageable pageable);

    Page<PurchaseOrder> findBySupplierId(Long supplierId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(p.totalAmount), 0) FROM PurchaseOrder p WHERE p.orderDate BETWEEN :from AND :to AND p.status != 'CANCELLED'")
    BigDecimal sumTotalByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    List<PurchaseOrder> findByOrderDateBetween(LocalDate from, LocalDate to);
}
