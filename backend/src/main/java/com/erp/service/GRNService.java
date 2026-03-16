package com.erp.service;

import com.erp.dto.GrnDto;
import com.erp.model.*;
import com.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@Transactional
public class GRNService {

    @Autowired private GRNRepository grnRepository;
    @Autowired private PurchaseOrderRepository purchaseOrderRepository;
    @Autowired private SupplierRepository supplierRepository;
    @Autowired private ProductRepository productRepository;

    private static final AtomicLong counter = new AtomicLong(3000);

    public Page<GrnDto> getAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return grnRepository.findAll(pageable).map(this::toDto);
    }

    public GrnDto getById(Long id) {
        return toDto(grnRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("GRN not found: " + id)));
    }

    public GrnDto create(GrnDto dto) {
        GRN grn = GRN.builder()
                .grnNumber("GRN-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"))
                        + "-" + String.format("%04d", counter.incrementAndGet()))
                .receivedDate(dto.getReceivedDate() != null ? dto.getReceivedDate() : LocalDate.now())
                .receivedBy(dto.getReceivedBy())
                .notes(dto.getNotes())
                .build();

        // Link purchase order if provided
        if (dto.getPurchaseOrderId() != null) {
            PurchaseOrder po = purchaseOrderRepository.findById(dto.getPurchaseOrderId())
                    .orElseThrow(() -> new RuntimeException("PO not found"));
            grn.setPurchaseOrder(po);
            grn.setSupplier(po.getSupplier());
        } else if (dto.getSupplierId() != null) {
            Supplier supplier = supplierRepository.findById(dto.getSupplierId())
                    .orElseThrow(() -> new RuntimeException("Supplier not found"));
            grn.setSupplier(supplier);
        }

        List<GRNItem> items = dto.getItems().stream().map(itemDto -> {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemDto.getProductId()));

            // UPDATE STOCK — core GRN logic
            product.setCurrentStock(product.getCurrentStock() + itemDto.getQuantityReceived());
            productRepository.save(product);

            return GRNItem.builder()
                    .grn(grn)
                    .product(product)
                    .quantityOrdered(itemDto.getQuantityOrdered() != null ? itemDto.getQuantityOrdered() : 0)
                    .quantityReceived(itemDto.getQuantityReceived())
                    .remarks(itemDto.getRemarks())
                    .build();
        }).collect(Collectors.toList());

        grn.setItems(items);

        // Update PO status to RECEIVED if present
        if (grn.getPurchaseOrder() != null) {
            PurchaseOrder po = grn.getPurchaseOrder();
            po.setStatus(PurchaseOrder.OrderStatus.RECEIVED);
            purchaseOrderRepository.save(po);
        }

        return toDto(grnRepository.save(grn));
    }

    private GrnDto toDto(GRN grn) {
        List<GrnDto.GrnItemDto> items = grn.getItems().stream().map(item ->
                new GrnDto.GrnItemDto(
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getProduct().getSku(),
                        item.getQuantityOrdered(),
                        item.getQuantityReceived(),
                        item.getRemarks()
                )).collect(Collectors.toList());

        return GrnDto.builder()
                .id(grn.getId())
                .grnNumber(grn.getGrnNumber())
                .purchaseOrderId(grn.getPurchaseOrder() != null ? grn.getPurchaseOrder().getId() : null)
                .purchaseOrderNumber(grn.getPurchaseOrder() != null ? grn.getPurchaseOrder().getOrderNumber() : null)
                .supplierId(grn.getSupplier() != null ? grn.getSupplier().getId() : null)
                .supplierName(grn.getSupplier() != null ? grn.getSupplier().getName() : null)
                .items(items)
                .receivedDate(grn.getReceivedDate())
                .receivedBy(grn.getReceivedBy())
                .notes(grn.getNotes())
                .createdAt(grn.getCreatedAt())
                .build();
    }
}
