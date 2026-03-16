package com.erp.service;

import com.erp.dto.DashboardDto;
import com.erp.model.*;
import com.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    @Autowired private SalesOrderRepository salesOrderRepository;
    @Autowired private PurchaseOrderRepository purchaseOrderRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private InvoiceRepository invoiceRepository;

    public DashboardDto.SalesSummary getSalesSummary() {
        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.withDayOfMonth(1);
        LocalDate startOfLastMonth = startOfMonth.minusMonths(1);
        LocalDate endOfLastMonth = startOfMonth.minusDays(1);

        BigDecimal thisMonthSales = salesOrderRepository.sumTotalByDateRange(startOfMonth, now);
        BigDecimal lastMonthSales = salesOrderRepository.sumTotalByDateRange(startOfLastMonth, endOfLastMonth);

        long totalOrders = salesOrderRepository.count();
        long pendingOrders = salesOrderRepository.countByStatus(SalesOrder.OrderStatus.PENDING);
        long approvedOrders = salesOrderRepository.countByStatus(SalesOrder.OrderStatus.APPROVED);

        // Monthly chart — last 6 months
        List<DashboardDto.MonthlySales> monthlySales = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate monthStart = now.withDayOfMonth(1).minusMonths(i);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            BigDecimal amount = salesOrderRepository.sumTotalByDateRange(monthStart, monthEnd);
            List<SalesOrder> orders = salesOrderRepository.findByDateRange(monthStart, monthEnd);
            monthlySales.add(DashboardDto.MonthlySales.builder()
                    .month(monthStart.format(DateTimeFormatter.ofPattern("MMM yyyy")))
                    .amount(amount)
                    .orderCount(orders.size())
                    .build());
        }

        return DashboardDto.SalesSummary.builder()
                .totalSalesThisMonth(thisMonthSales)
                .totalSalesLastMonth(lastMonthSales)
                .totalOrders(totalOrders)
                .pendingOrders(pendingOrders)
                .approvedOrders(approvedOrders)
                .monthlySales(monthlySales)
                .build();
    }

    public DashboardDto.PurchaseSummary getPurchaseSummary() {
        LocalDate now = LocalDate.now();
        LocalDate startOfMonth = now.withDayOfMonth(1);
        BigDecimal thisMonthPurchases = purchaseOrderRepository.sumTotalByDateRange(startOfMonth, now);

        return DashboardDto.PurchaseSummary.builder()
                .totalPurchasesThisMonth(thisMonthPurchases)
                .totalOrders(purchaseOrderRepository.count())
                .build();
    }

    public List<DashboardDto.StockAlert> getStockAlerts() {
        return productRepository.findLowStockProducts().stream()
                .map(p -> DashboardDto.StockAlert.builder()
                        .productId(p.getId())
                        .productName(p.getName())
                        .sku(p.getSku())
                        .currentStock(p.getCurrentStock())
                        .reorderLevel(p.getReorderLevel())
                        .build())
                .collect(Collectors.toList());
    }

    public List<DashboardDto.TopProduct> getTopProducts() {
        // Aggregate from all sales orders
        Map<String, DashboardDto.TopProduct> topMap = new LinkedHashMap<>();

        salesOrderRepository.findAll().forEach(order -> {
            if (order.getStatus() != SalesOrder.OrderStatus.CANCELLED) {
                order.getItems().forEach(item -> {
                    String key = item.getProduct().getSku();
                    DashboardDto.TopProduct existing = topMap.get(key);
                    if (existing == null) {
                        topMap.put(key, DashboardDto.TopProduct.builder()
                                .productName(item.getProduct().getName())
                                .sku(key)
                                .totalQuantitySold(item.getQuantity())
                                .totalRevenue(item.getSubtotal())
                                .build());
                    } else {
                        existing.setTotalQuantitySold(existing.getTotalQuantitySold() + item.getQuantity());
                        existing.setTotalRevenue(existing.getTotalRevenue().add(item.getSubtotal()));
                    }
                });
            }
        });

        return topMap.values().stream()
                .sorted(Comparator.comparing(DashboardDto.TopProduct::getTotalQuantitySold).reversed())
                .limit(10)
                .collect(Collectors.toList());
    }
}
