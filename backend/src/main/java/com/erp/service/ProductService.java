package com.erp.service;

import com.erp.dto.ProductDto;
import com.erp.model.Product;
import com.erp.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    public Page<ProductDto> getAllProducts(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        Page<Product> products;
        if (search != null && !search.isBlank()) {
            products = productRepository.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(search, search, pageable);
        } else {
            products = productRepository.findAll(pageable);
        }
        return products.map(this::toDto);
    }

    public ProductDto getById(Long id) {
        return toDto(productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id)));
    }

    public ProductDto create(ProductDto dto) {
        if (productRepository.existsBySku(dto.getSku())) {
            throw new RuntimeException("SKU already exists: " + dto.getSku());
        }
        Product product = fromDto(dto);
        return toDto(productRepository.save(product));
    }

    public ProductDto update(Long id, ProductDto dto) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found: " + id));

        if (!existing.getSku().equals(dto.getSku()) && productRepository.existsBySku(dto.getSku())) {
            throw new RuntimeException("SKU already exists: " + dto.getSku());
        }

        existing.setName(dto.getName());
        existing.setSku(dto.getSku());
        existing.setCategory(dto.getCategory());
        existing.setUnitPrice(dto.getUnitPrice());
        existing.setCurrentStock(dto.getCurrentStock() != null ? dto.getCurrentStock() : existing.getCurrentStock());
        existing.setReorderLevel(dto.getReorderLevel() != null ? dto.getReorderLevel() : existing.getReorderLevel());
        existing.setDescription(dto.getDescription());
        existing.setUnit(dto.getUnit());

        return toDto(productRepository.save(existing));
    }

    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new RuntimeException("Product not found: " + id);
        }
        productRepository.deleteById(id);
    }

    public List<ProductDto> getLowStockProducts() {
        return productRepository.findLowStockProducts().stream()
                .map(this::toDto).collect(Collectors.toList());
    }

    public List<String> getCategories() {
        return productRepository.findAllCategories();
    }

    private ProductDto toDto(Product p) {
        return ProductDto.builder()
                .id(p.getId()).name(p.getName()).sku(p.getSku())
                .category(p.getCategory()).unitPrice(p.getUnitPrice())
                .currentStock(p.getCurrentStock()).reorderLevel(p.getReorderLevel())
                .description(p.getDescription()).unit(p.getUnit())
                .build();
    }

    private Product fromDto(ProductDto dto) {
        return Product.builder()
                .name(dto.getName()).sku(dto.getSku())
                .category(dto.getCategory()).unitPrice(dto.getUnitPrice())
                .currentStock(dto.getCurrentStock() != null ? dto.getCurrentStock() : 0)
                .reorderLevel(dto.getReorderLevel() != null ? dto.getReorderLevel() : 10)
                .description(dto.getDescription()).unit(dto.getUnit())
                .build();
    }
}
