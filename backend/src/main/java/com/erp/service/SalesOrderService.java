package com.erp.service;

import com.erp.dto.SalesOrderDto;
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
public class SalesOrderService {

    @Autowired private SalesOrderRepository salesOrderRepository;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private ProductRepository productRepository;

    private static final AtomicLong counter = new AtomicLong(1000);

    public Page<SalesOrderDto> getAll(int page, int size, SalesOrder.OrderStatus status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<SalesOrder> orders;
        if (status != null) {
            orders = salesOrderRepository.findByStatus(status, pageable);
        } else {
            orders = salesOrderRepository.findAll(pageable);
        }
        return orders.map(this::toDto);
    }

    public SalesOrderDto getById(Long id) {
        return toDto(salesOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sales order not found: " + id)));
    }

    public SalesOrderDto create(SalesOrderDto dto) {
        Customer customer = customerRepository.findById(dto.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        SalesOrder order = SalesOrder.builder()
                .orderNumber(generateOrderNumber("SO"))
                .customer(customer)
                .orderDate(dto.getOrderDate() != null ? dto.getOrderDate() : LocalDate.now())
                .notes(dto.getNotes())
                .status(SalesOrder.OrderStatus.PENDING)
                .build();

        List<SalesOrderItem> items = dto.getItems().stream().map(itemDto -> {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemDto.getProductId()));
            SalesOrderItem item = SalesOrderItem.builder()
                    .salesOrder(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .unitPrice(product.getUnitPrice())
                    .build();
            item.calculateSubtotal();
            return item;
        }).collect(Collectors.toList());

        order.setItems(items);
        order.setTotalAmount(items.stream()
                .map(SalesOrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return toDto(salesOrderRepository.save(order));
    }

    public SalesOrderDto updateStatus(Long id, SalesOrder.OrderStatus status) {
        SalesOrder order = salesOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sales order not found: " + id));
        order.setStatus(status);
        return toDto(salesOrderRepository.save(order));
    }

    private String generateOrderNumber(String prefix) {
        return prefix + "-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"))
                + "-" + String.format("%04d", counter.incrementAndGet());
    }

    private SalesOrderDto toDto(SalesOrder order) {
        List<SalesOrderDto.OrderItemDto> items = order.getItems().stream().map(item ->
                new SalesOrderDto.OrderItemDto(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getProduct().getSku(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getSubtotal()
                )).collect(Collectors.toList());

        return SalesOrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getName())
                .items(items)
                .orderDate(order.getOrderDate())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .notes(order.getNotes())
                .createdAt(order.getCreatedAt())
                .build();
    }
}
