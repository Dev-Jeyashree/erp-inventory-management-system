package com.erp.controller;

import com.erp.dto.SalesOrderDto;
import com.erp.model.SalesOrder;
import com.erp.service.SalesOrderService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sales-orders")
@Tag(name = "Sales Orders", description = "Sales order management APIs")
@SecurityRequirement(name = "bearerAuth")
public class SalesOrderController {

    @Autowired private SalesOrderService salesOrderService;

    @GetMapping
    public ResponseEntity<Page<SalesOrderDto>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) SalesOrder.OrderStatus status) {
        return ResponseEntity.ok(salesOrderService.getAll(page, size, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalesOrderDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(salesOrderService.getById(id));
    }

    @PostMapping
    public ResponseEntity<SalesOrderDto> create(@Valid @RequestBody SalesOrderDto dto) {
        return ResponseEntity.ok(salesOrderService.create(dto));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<SalesOrderDto> updateStatus(
            @PathVariable Long id,
            @RequestParam SalesOrder.OrderStatus status) {
        return ResponseEntity.ok(salesOrderService.updateStatus(id, status));
    }
}
