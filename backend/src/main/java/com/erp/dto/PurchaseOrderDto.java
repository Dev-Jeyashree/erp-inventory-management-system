package com.erp.dto;

import com.erp.model.PurchaseOrder;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseOrderDto {
    private Long id;
    private String orderNumber;

    @NotNull(message = "Supplier is required")
    private Long supplierId;
    private String supplierName;

    @NotEmpty(message = "At least one item is required")
    private List<OrderItemDto> items;

    private LocalDate orderDate;
    private LocalDate expectedDeliveryDate;
    private PurchaseOrder.OrderStatus status;
    private BigDecimal totalAmount;
    private String notes;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemDto {
        private Long productId;
        private String productName;
        private String sku;

        @Min(1)
        private Integer quantity;

        private BigDecimal unitPrice;
        private BigDecimal subtotal;
    }
}
