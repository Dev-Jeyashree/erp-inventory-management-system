package com.erp;

import com.erp.dto.ProductDto;
import com.erp.model.Product;
import com.erp.repository.ProductRepository;
import com.erp.service.ProductService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.*;
import org.springframework.data.domain.*;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class ProductServiceTest {

    @InjectMocks
    private ProductService productService;

    @Mock
    private ProductRepository productRepository;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void testCreateProduct_success() {
        ProductDto dto = ProductDto.builder()
                .name("Widget A").sku("WGT-001")
                .unitPrice(BigDecimal.valueOf(99.99))
                .currentStock(100).reorderLevel(10)
                .build();

        Product saved = Product.builder()
                .id(1L).name("Widget A").sku("WGT-001")
                .unitPrice(BigDecimal.valueOf(99.99))
                .currentStock(100).reorderLevel(10)
                .build();

        when(productRepository.existsBySku("WGT-001")).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenReturn(saved);

        ProductDto result = productService.create(dto);

        assertNotNull(result);
        assertEquals("Widget A", result.getName());
        assertEquals("WGT-001", result.getSku());
        verify(productRepository, times(1)).save(any());
    }

    @Test
    void testCreateProduct_duplicateSku_throws() {
        ProductDto dto = ProductDto.builder()
                .name("Widget B").sku("WGT-001")
                .unitPrice(BigDecimal.valueOf(50.0))
                .build();

        when(productRepository.existsBySku("WGT-001")).thenReturn(true);

        assertThrows(RuntimeException.class, () -> productService.create(dto));
    }

    @Test
    void testGetById_notFound_throws() {
        when(productRepository.findById(999L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> productService.getById(999L));
    }

    @Test
    void testDeleteProduct_success() {
        when(productRepository.existsById(1L)).thenReturn(true);
        doNothing().when(productRepository).deleteById(1L);

        assertDoesNotThrow(() -> productService.delete(1L));
        verify(productRepository).deleteById(1L);
    }

    @Test
    void testGetAllProducts_withSearch() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("name").ascending());
        Page<Product> mockPage = Page.empty(pageable);

        when(productRepository.findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(
                eq("widget"), eq("widget"), any(Pageable.class))).thenReturn(mockPage);

        Page<ProductDto> result = productService.getAllProducts(0, 10, "widget");

        assertNotNull(result);
        assertTrue(result.isEmpty());
    }
}
