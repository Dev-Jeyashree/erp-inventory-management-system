package com.erp.service;

import com.erp.model.Supplier;
import com.erp.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SupplierService {

    @Autowired private SupplierRepository supplierRepository;

    public Page<Supplier> getAll(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("name"));
        if (search != null && !search.isBlank()) {
            return supplierRepository.findByNameContainingIgnoreCase(search, pageable);
        }
        return supplierRepository.findAll(pageable);
    }

    public Supplier getById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Supplier not found: " + id));
    }

    public Supplier create(Supplier supplier) {
        return supplierRepository.save(supplier);
    }

    public Supplier update(Long id, Supplier updated) {
        Supplier existing = getById(id);
        existing.setName(updated.getName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setAddress(updated.getAddress());
        existing.setGstin(updated.getGstin());
        existing.setContactPerson(updated.getContactPerson());
        return supplierRepository.save(existing);
    }

    public void delete(Long id) {
        supplierRepository.deleteById(id);
    }
}
