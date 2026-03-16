package com.erp;

import com.erp.dto.GrnDto;
import com.erp.model.*;
import com.erp.repository.*;
import com.erp.service.GRNService;

import org.junit.jupiter.api.*;
import org.mockito.*;
import org.springframework.data.domain.*;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class GRNServiceTest {

    @InjectMocks private GRNService grnService;
    @Mock private GRNRepository grnRepository;
    @Mock private PurchaseOrderRepository purchaseOrderRepository;
    @Mock private SupplierRepository supplierRepository;
    @Mock private ProductRepository productRepository;

    @BeforeEach
    void setUp() { MockitoAnnotations.openMocks(this); }

    @Test
    void createGRN_updatesStock() {
        Product product = Product.builder().id(1L).name("Widget").sku("WGT-001")
                .currentStock(10).reorderLevel(5).build();

        GrnDto.GrnItemDto itemDto = new GrnDto.GrnItemDto(1L, "Widget", "WGT-001", 20, 15, "Good condition");

        GrnDto dto = GrnDto.builder()
                .supplierId(1L)
                .items(List.of(itemDto))
                .receivedBy("Arjun")
                .build();

        Supplier supplier = Supplier.builder().id(1L).name("HP India").build();

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));
        when(supplierRepository.findById(1L)).thenReturn(Optional.of(supplier));

        GRN savedGRN = GRN.builder().id(1L).grnNumber("GRN-202401-3001")
                .supplier(supplier).items(new ArrayList<>()).build();
        when(grnRepository.save(any())).thenReturn(savedGRN);

        GrnDto result = grnService.create(dto);

        assertNotNull(result);
        // Verify stock was updated: 10 + 15 = 25
        assertEquals(25, product.getCurrentStock());
        verify(productRepository, times(1)).save(product);
    }

    @Test
    void createGRN_productNotFound_throws() {
        GrnDto.GrnItemDto itemDto = new GrnDto.GrnItemDto(99L, null, null, 0, 5, null);
        GrnDto dto = GrnDto.builder().items(List.of(itemDto)).build();
        when(productRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> grnService.create(dto));
    }

    @Test
    void getAll_returnsPaginatedGRNs() {
        when(grnRepository.findAll(any(Pageable.class))).thenReturn(Page.empty());
        Page<GrnDto> result = grnService.getAll(0, 10);
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }
}
