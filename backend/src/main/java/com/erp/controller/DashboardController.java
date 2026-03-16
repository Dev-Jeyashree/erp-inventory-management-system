package com.erp.controller;

import com.erp.dto.DashboardDto;
import com.erp.service.DashboardService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Dashboard and reporting APIs")
@SecurityRequirement(name = "bearerAuth")
public class DashboardController {

    @Autowired private DashboardService dashboardService;

    @GetMapping("/sales-summary")
    public ResponseEntity<DashboardDto.SalesSummary> getSalesSummary() {
        return ResponseEntity.ok(dashboardService.getSalesSummary());
    }

    @GetMapping("/purchase-summary")
    public ResponseEntity<DashboardDto.PurchaseSummary> getPurchaseSummary() {
        return ResponseEntity.ok(dashboardService.getPurchaseSummary());
    }

    @GetMapping("/stock-alerts")
    public ResponseEntity<List<DashboardDto.StockAlert>> getStockAlerts() {
        return ResponseEntity.ok(dashboardService.getStockAlerts());
    }

    @GetMapping("/top-products")
    public ResponseEntity<List<DashboardDto.TopProduct>> getTopProducts() {
        return ResponseEntity.ok(dashboardService.getTopProducts());
    }
}
