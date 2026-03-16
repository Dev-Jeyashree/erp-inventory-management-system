package com.erp.controller;

import com.erp.dto.PurchaseOrderDto;
import com.erp.model.PurchaseOrder;
import com.erp.service.PurchaseOrderService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/purchase-orders")
@Tag(name = "Purchase Orders", description = "Purchase order management APIs")
@SecurityRequirement(name = "bearerAuth")
public class PurchaseOrderController {

    @Autowired private PurchaseOrderService purchaseOrderService;

    @GetMapping
    public ResponseEntity<Page<PurchaseOrderDto>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) PurchaseOrder.OrderStatus status) {
        return ResponseEntity.ok(purchaseOrderService.getAll(page, size, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getById(id));
    }

    @PostMapping
    public ResponseEntity<PurchaseOrderDto> create(@Valid @RequestBody PurchaseOrderDto dto) {
        return ResponseEntity.ok(purchaseOrderService.create(dto));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<PurchaseOrderDto> updateStatus(
            @PathVariable Long id,
            @RequestParam PurchaseOrder.OrderStatus status) {
        return ResponseEntity.ok(purchaseOrderService.updateStatus(id, status));
    }
}
