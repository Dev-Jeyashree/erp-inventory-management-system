package com.erp.service;

import com.erp.dto.InvoiceDto;
import com.erp.model.*;
import com.erp.repository.*;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicLong;

@Service
@Transactional
public class InvoiceService {

    @Autowired private InvoiceRepository invoiceRepository;
    @Autowired private SalesOrderRepository salesOrderRepository;
    @Autowired private CustomerRepository customerRepository;

    private static final AtomicLong counter = new AtomicLong(5000);

    public Page<InvoiceDto> getAll(int page, int size, Invoice.InvoiceStatus status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Invoice> invoices = (status != null)
                ? invoiceRepository.findByStatus(status, pageable)
                : invoiceRepository.findAll(pageable);
        return invoices.map(this::toDto);
    }

    public InvoiceDto getById(Long id) {
        return toDto(invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found: " + id)));
    }

    public InvoiceDto createFromSalesOrder(Long salesOrderId) {
        if (invoiceRepository.existsBySalesOrderId(salesOrderId)) {
            throw new RuntimeException("Invoice already exists for this sales order");
        }

        SalesOrder order = salesOrderRepository.findById(salesOrderId)
                .orElseThrow(() -> new RuntimeException("Sales order not found"));

        if (order.getStatus() != SalesOrder.OrderStatus.APPROVED) {
            throw new RuntimeException("Only APPROVED sales orders can be invoiced");
        }

        BigDecimal subtotal = order.getTotalAmount();
        BigDecimal taxRate = BigDecimal.valueOf(18);
        BigDecimal taxAmount = subtotal.multiply(taxRate).divide(BigDecimal.valueOf(100));
        BigDecimal totalPayable = subtotal.add(taxAmount);

        Invoice invoice = Invoice.builder()
                .invoiceNumber("INV-" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"))
                        + "-" + String.format("%04d", counter.incrementAndGet()))
                .customer(order.getCustomer())
                .salesOrder(order)
                .invoiceDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(30))
                .subtotal(subtotal)
                .taxRate(taxRate)
                .taxAmount(taxAmount)
                .totalPayable(totalPayable)
                .status(Invoice.InvoiceStatus.UNPAID)
                .build();

        return toDto(invoiceRepository.save(invoice));
    }

    public InvoiceDto updateStatus(Long id, Invoice.InvoiceStatus status) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
        invoice.setStatus(status);
        return toDto(invoiceRepository.save(invoice));
    }

    public byte[] generatePdf(Long invoiceId) throws Exception {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 54, 36);
        PdfWriter.getInstance(document, baos);

        document.open();

        // Fonts
        Font titleFont = new Font(Font.FontFamily.HELVETICA, 20, Font.BOLD, BaseColor.DARK_GRAY);
        Font headerFont = new Font(Font.FontFamily.HELVETICA, 10, Font.BOLD);
        Font normalFont = new Font(Font.FontFamily.HELVETICA, 10);
        Font smallFont = new Font(Font.FontFamily.HELVETICA, 9, Font.NORMAL, BaseColor.GRAY);

        // Title
        Paragraph title = new Paragraph("INVOICE", titleFont);
        title.setAlignment(Element.ALIGN_RIGHT);
        document.add(title);

        Paragraph invoiceNum = new Paragraph(invoice.getInvoiceNumber(), headerFont);
        invoiceNum.setAlignment(Element.ALIGN_RIGHT);
        document.add(invoiceNum);

        document.add(Chunk.NEWLINE);

        // Company and Customer info
        PdfPTable infoTable = new PdfPTable(2);
        infoTable.setWidthPercentage(100);
        infoTable.setSpacingBefore(10);

        PdfPCell fromCell = new PdfPCell();
        fromCell.setBorder(Rectangle.NO_BORDER);
        fromCell.addElement(new Paragraph("FROM:", headerFont));
        fromCell.addElement(new Paragraph("ERP Management Co.", normalFont));
        fromCell.addElement(new Paragraph("123 Business Street", normalFont));
        fromCell.addElement(new Paragraph("info@erp-company.com", normalFont));

        PdfPCell toCell = new PdfPCell();
        toCell.setBorder(Rectangle.NO_BORDER);
        toCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        toCell.addElement(new Paragraph("BILL TO:", headerFont));
        toCell.addElement(new Paragraph(invoice.getCustomer().getName(), normalFont));
        if (invoice.getCustomer().getAddress() != null)
            toCell.addElement(new Paragraph(invoice.getCustomer().getAddress(), normalFont));
        toCell.addElement(new Paragraph(invoice.getCustomer().getEmail(), normalFont));

        infoTable.addCell(fromCell);
        infoTable.addCell(toCell);
        document.add(infoTable);

        document.add(Chunk.NEWLINE);

        // Invoice details
        PdfPTable detailsTable = new PdfPTable(4);
        detailsTable.setWidthPercentage(100);
        detailsTable.setSpacingBefore(10);
        String[] detailHeaders = {"Invoice Date", "Due Date", "Sales Order", "Status"};
        for (String h : detailHeaders) {
            PdfPCell c = new PdfPCell(new Phrase(h, headerFont));
            c.setBackgroundColor(new BaseColor(240, 240, 240));
            c.setPadding(5);
            detailsTable.addCell(c);
        }
        detailsTable.addCell(new Phrase(invoice.getInvoiceDate().toString(), normalFont));
        detailsTable.addCell(new Phrase(invoice.getDueDate().toString(), normalFont));
        detailsTable.addCell(new Phrase(
                invoice.getSalesOrder() != null ? invoice.getSalesOrder().getOrderNumber() : "-", normalFont));
        detailsTable.addCell(new Phrase(invoice.getStatus().name(), normalFont));
        document.add(detailsTable);

        document.add(Chunk.NEWLINE);

        // Items table
        if (invoice.getSalesOrder() != null && invoice.getSalesOrder().getItems() != null) {
            PdfPTable itemsTable = new PdfPTable(new float[]{4, 1, 2, 2});
            itemsTable.setWidthPercentage(100);
            itemsTable.setSpacingBefore(10);

            String[] itemHeaders = {"Product", "Qty", "Unit Price", "Subtotal"};
            for (String h : itemHeaders) {
                PdfPCell c = new PdfPCell(new Phrase(h, headerFont));
                c.setBackgroundColor(new BaseColor(50, 90, 150));
                c.setExtraParagraphSpace(3);
                c.setPadding(5);
                Font wf = new Font(Font.FontFamily.HELVETICA, 10, Font.BOLD, BaseColor.WHITE);
                c.setPhrase(new Phrase(h, wf));
                itemsTable.addCell(c);
            }

            for (SalesOrderItem item : invoice.getSalesOrder().getItems()) {
                itemsTable.addCell(new Phrase(item.getProduct().getName(), normalFont));
                itemsTable.addCell(new Phrase(String.valueOf(item.getQuantity()), normalFont));
                itemsTable.addCell(new Phrase("₹" + item.getUnitPrice(), normalFont));
                itemsTable.addCell(new Phrase("₹" + item.getSubtotal(), normalFont));
            }
            document.add(itemsTable);
        }

        document.add(Chunk.NEWLINE);

        // Totals
        PdfPTable totalsTable = new PdfPTable(new float[]{3, 1});
        totalsTable.setWidthPercentage(40);
        totalsTable.setHorizontalAlignment(Element.ALIGN_RIGHT);

        addTotalRow(totalsTable, "Subtotal:", "₹" + invoice.getSubtotal(), normalFont, headerFont);
        addTotalRow(totalsTable, "GST (" + invoice.getTaxRate() + "%):", "₹" + invoice.getTaxAmount(), normalFont, headerFont);
        addTotalRow(totalsTable, "TOTAL PAYABLE:", "₹" + invoice.getTotalPayable(), headerFont, headerFont);

        document.add(totalsTable);

        document.close();
        return baos.toByteArray();
    }

    private void addTotalRow(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell labelCell = new PdfPCell(new Phrase(label, labelFont));
        labelCell.setBorder(Rectangle.NO_BORDER);
        labelCell.setPadding(3);
        PdfPCell valueCell = new PdfPCell(new Phrase(value, valueFont));
        valueCell.setBorder(Rectangle.NO_BORDER);
        valueCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        valueCell.setPadding(3);
        table.addCell(labelCell);
        table.addCell(valueCell);
    }

    private InvoiceDto toDto(Invoice invoice) {
        return InvoiceDto.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .customerId(invoice.getCustomer().getId())
                .customerName(invoice.getCustomer().getName())
                .customerEmail(invoice.getCustomer().getEmail())
                .customerAddress(invoice.getCustomer().getAddress())
                .salesOrderId(invoice.getSalesOrder() != null ? invoice.getSalesOrder().getId() : null)
                .salesOrderNumber(invoice.getSalesOrder() != null ? invoice.getSalesOrder().getOrderNumber() : null)
                .invoiceDate(invoice.getInvoiceDate())
                .dueDate(invoice.getDueDate())
                .subtotal(invoice.getSubtotal())
                .taxRate(invoice.getTaxRate())
                .taxAmount(invoice.getTaxAmount())
                .totalPayable(invoice.getTotalPayable())
                .status(invoice.getStatus())
                .notes(invoice.getNotes())
                .createdAt(invoice.getCreatedAt())
                .build();
    }
}
