package com.erp.controller;

import com.erp.dto.GrnDto;
import com.erp.service.GRNService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/grns")
@Tag(name = "GRN", description = "Goods Receipt Note APIs")
@SecurityRequirement(name = "bearerAuth")
public class GRNController {

    @Autowired private GRNService grnService;

    @GetMapping
    public ResponseEntity<Page<GrnDto>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(grnService.getAll(page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GrnDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(grnService.getById(id));
    }

    @PostMapping
    public ResponseEntity<GrnDto> create(@Valid @RequestBody GrnDto dto) {
        return ResponseEntity.ok(grnService.create(dto));
    }
}
