package com.erp.repository;

import com.erp.model.SalesOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface SalesOrderRepository extends JpaRepository<SalesOrder, Long> {

    Page<SalesOrder> findByStatus(SalesOrder.OrderStatus status, Pageable pageable);

    Page<SalesOrder> findByCustomerId(Long customerId, Pageable pageable);

    List<SalesOrder> findByStatusAndOrderDateBetween(
            SalesOrder.OrderStatus status, LocalDate from, LocalDate to);

    @Query("SELECT COALESCE(SUM(s.totalAmount), 0) FROM SalesOrder s WHERE s.orderDate BETWEEN :from AND :to AND s.status != 'CANCELLED'")
    BigDecimal sumTotalByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT COUNT(s) FROM SalesOrder s WHERE s.status = :status")
    long countByStatus(@Param("status") SalesOrder.OrderStatus status);

    @Query("SELECT s FROM SalesOrder s WHERE s.orderDate BETWEEN :from AND :to ORDER BY s.orderDate DESC")
    List<SalesOrder> findByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);
}
