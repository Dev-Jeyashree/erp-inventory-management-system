package com.erp.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GrnDto {
    private Long id;
    private String grnNumber;
    private Long purchaseOrderId;
    private String purchaseOrderNumber;
    private Long supplierId;
    private String supplierName;

    @NotEmpty(message = "At least one item is required")
    private List<GrnItemDto> items;

    private LocalDate receivedDate;
    private String receivedBy;
    private String notes;
    private LocalDateTime createdAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GrnItemDto {
        private Long productId;
        private String productName;
        private String sku;

        @Min(0)
        private Integer quantityOrdered;

        @Min(1)
        private Integer quantityReceived;

        private String remarks;
    }
}
