package com.erp.repository;

import com.erp.model.Invoice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Page<Invoice> findByStatus(Invoice.InvoiceStatus status, Pageable pageable);
    Page<Invoice> findByCustomerId(Long customerId, Pageable pageable);

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.status = 'UNPAID'")
    long countUnpaid();

    @Query("SELECT i FROM Invoice i WHERE i.invoiceDate BETWEEN :from AND :to")
    List<Invoice> findByDateRange(@Param("from") LocalDate from, @Param("to") LocalDate to);

    boolean existsBySalesOrderId(Long salesOrderId);
}
