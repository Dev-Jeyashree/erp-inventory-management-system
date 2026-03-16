package com.erp.service;

import com.erp.dto.PurchaseOrderDto;
import com.erp.model.*;
import com.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@Transactional
public class PurchaseOrderService {

    @Autowired private PurchaseOrderRepository purchaseOrderRepository;
    @Autowired private SupplierRepository supplierRepository;
    @Autowired private ProductRepository productRepository;

    private static final AtomicLong counter = new AtomicLong(2000);

    public Page<PurchaseOrderDto> getAll(int page, int size, PurchaseOrder.OrderStatus status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<PurchaseOrder> orders = (status != null)
                ? purchaseOrderRepository.findByStatus(status, pageable)
                : purchaseOrderRepository.findAll(pageable);
        return orders.map(this::toDto);
    }

    public PurchaseOrderDto getById(Long id) {
        return toDto(purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found: " + id)));
    }

    public PurchaseOrderDto create(PurchaseOrderDto dto) {
        Supplier supplier = supplierRepository.findById(dto.getSupplierId())
                .orElseThrow(() -> new RuntimeException("Supplier not found"));

        PurchaseOrder order = PurchaseOrder.builder()
                .orderNumber("PO-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"))
                        + "-" + String.format("%04d", counter.incrementAndGet()))
                .supplier(supplier)
                .orderDate(dto.getOrderDate() != null ? dto.getOrderDate() : LocalDate.now())
                .expectedDeliveryDate(dto.getExpectedDeliveryDate())
                .notes(dto.getNotes())
                .status(PurchaseOrder.OrderStatus.ORDERED)
                .build();

        List<PurchaseOrderItem> items = dto.getItems().stream().map(itemDto -> {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemDto.getProductId()));
            PurchaseOrderItem item = PurchaseOrderItem.builder()
                    .purchaseOrder(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .unitPrice(itemDto.getUnitPrice() != null ? itemDto.getUnitPrice() : product.getUnitPrice())
                    .build();
            item.calculateSubtotal();
            return item;
        }).collect(Collectors.toList());

        order.setItems(items);
        order.setTotalAmount(items.stream()
                .map(PurchaseOrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return toDto(purchaseOrderRepository.save(order));
    }

    public PurchaseOrderDto updateStatus(Long id, PurchaseOrder.OrderStatus status) {
        PurchaseOrder order = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found: " + id));
        order.setStatus(status);
        return toDto(purchaseOrderRepository.save(order));
    }

    private PurchaseOrderDto toDto(PurchaseOrder order) {
        List<PurchaseOrderDto.OrderItemDto> items = order.getItems().stream().map(item ->
                new PurchaseOrderDto.OrderItemDto(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getProduct().getSku(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()
                )).collect(Collectors.toList());

        return PurchaseOrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .supplierId(order.getSupplier().getId())
                .supplierName(order.getSupplier().getName())
                .items(items)
                .orderDate(order.getOrderDate())
                .expectedDeliveryDate(order.getExpectedDeliveryDate())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .notes(order.getNotes())
                .createdAt(order.getCreatedAt())
                .build();
    }
}
