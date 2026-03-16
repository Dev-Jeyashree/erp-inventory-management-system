package com.erp.controller;

import com.erp.dto.InvoiceDto;
import com.erp.model.Invoice;
import com.erp.service.InvoiceService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/invoices")
@Tag(name = "Invoices", description = "Invoice management and PDF APIs")
@SecurityRequirement(name = "bearerAuth")
public class InvoiceController {

    @Autowired private InvoiceService invoiceService;

    @GetMapping
    public ResponseEntity<Page<InvoiceDto>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Invoice.InvoiceStatus status) {
        return ResponseEntity.ok(invoiceService.getAll(page, size, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InvoiceDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(invoiceService.getById(id));
    }

    @PostMapping("/from-order/{salesOrderId}")
    public ResponseEntity<InvoiceDto> createFromOrder(@PathVariable Long salesOrderId) {
        return ResponseEntity.ok(invoiceService.createFromSalesOrder(salesOrderId));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<InvoiceDto> updateStatus(
            @PathVariable Long id,
            @RequestParam Invoice.InvoiceStatus status) {
        return ResponseEntity.ok(invoiceService.updateStatus(id, status));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable Long id) throws Exception {
        byte[] pdf = invoiceService.generatePdf(id);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename("invoice-" + id + ".pdf").build());
        return new ResponseEntity<>(pdf, headers, HttpStatus.OK);
    }
}
