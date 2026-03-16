package com.erp;

import com.erp.dto.SalesOrderDto;
import com.erp.model.*;
import com.erp.repository.*;
import com.erp.service.SalesOrderService;

import org.junit.jupiter.api.*;
import org.mockito.*;
import org.springframework.data.domain.*;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

class SalesOrderServiceTest {

    @InjectMocks private SalesOrderService salesOrderService;
    @Mock private SalesOrderRepository salesOrderRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private ProductRepository productRepository;

    @BeforeEach
    void setUp() { MockitoAnnotations.openMocks(this); }

    @Test
    void createSalesOrder_success() {
        Customer customer = Customer.builder().id(1L).name("Test Corp").build();
        Product product = Product.builder().id(1L).name("Widget").sku("WGT").unitPrice(BigDecimal.valueOf(100)).currentStock(50).build();

        SalesOrderDto.OrderItemDto itemDto = new SalesOrderDto.OrderItemDto();
        itemDto.setProductId(1L); itemDto.setQuantity(3);

        SalesOrderDto dto = SalesOrderDto.builder()
                .customerId(1L).items(List.of(itemDto)).build();

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        SalesOrder savedOrder = SalesOrder.builder()
                .id(1L).orderNumber("SO-202401-1001").customer(customer)
                .status(SalesOrder.OrderStatus.PENDING).totalAmount(BigDecimal.valueOf(300))
                .items(new ArrayList<>()).build();
        when(salesOrderRepository.save(any())).thenReturn(savedOrder);

        SalesOrderDto result = salesOrderService.create(dto);

        assertNotNull(result);
        assertEquals("SO-202401-1001", result.getOrderNumber());
        assertEquals(SalesOrder.OrderStatus.PENDING, result.getStatus());
    }

    @Test
    void createSalesOrder_customerNotFound_throws() {
        SalesOrderDto dto = SalesOrderDto.builder().customerId(99L)
                .items(List.of(new SalesOrderDto.OrderItemDto())).build();
        when(customerRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(RuntimeException.class, () -> salesOrderService.create(dto));
    }

    @Test
    void updateStatus_success() {
        SalesOrder order = SalesOrder.builder().id(1L).status(SalesOrder.OrderStatus.PENDING)
                .customer(Customer.builder().id(1L).name("Customer").build())
                .items(new ArrayList<>()).build();
        when(salesOrderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(salesOrderRepository.save(any())).thenReturn(order);

        SalesOrderDto result = salesOrderService.updateStatus(1L, SalesOrder.OrderStatus.APPROVED);
        assertNotNull(result);
    }

    @Test
    void getAll_returnsPage() {
        Pageable pageable = PageRequest.of(0, 10, Sort.by("createdAt").descending());
        when(salesOrderRepository.findAll(any(Pageable.class))).thenReturn(Page.empty());
        Page<SalesOrderDto> result = salesOrderService.getAll(0, 10, null);
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }
}
