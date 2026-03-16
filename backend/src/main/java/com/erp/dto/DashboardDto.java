package com.erp.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
@Builder
public class DashboardDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SalesSummary {
        private BigDecimal totalSalesThisMonth;
        private BigDecimal totalSalesLastMonth;
        private long totalOrders;
        private long pendingOrders;
        private long approvedOrders;
        private List<MonthlySales> monthlySales;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PurchaseSummary {
        private BigDecimal totalPurchasesThisMonth;
        private long totalOrders;
        private long pendingOrders;
        private long receivedOrders;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StockAlert {
        private Long productId;
        private String productName;
        private String sku;
        private Integer currentStock;
        private Integer reorderLevel;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class MonthlySales {
        private String month;
        private BigDecimal amount;
        private long orderCount;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TopProduct {
        private String productName;
        private String sku;
        private Integer totalQuantitySold;
        private BigDecimal totalRevenue;
    }
}
