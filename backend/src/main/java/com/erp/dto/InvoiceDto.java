package com.erp.dto;

import com.erp.model.Invoice;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceDto {
    private Long id;
    private String invoiceNumber;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerAddress;
    private Long salesOrderId;
    private String salesOrderNumber;
    private LocalDate invoiceDate;
    private LocalDate dueDate;
    private BigDecimal subtotal;
    private BigDecimal taxRate;
    private BigDecimal taxAmount;
    private BigDecimal totalPayable;
    private Invoice.InvoiceStatus status;
    private String notes;
    private LocalDateTime createdAt;
}
