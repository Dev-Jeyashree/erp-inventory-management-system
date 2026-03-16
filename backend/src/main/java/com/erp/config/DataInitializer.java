package com.erp.config;

import com.erp.model.*;
import com.erp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private SupplierRepository supplierRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedProducts();
        seedCustomers();
        seedSuppliers();
        System.out.println("✅ ERP System: Demo data initialized successfully.");
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;

        userRepository.save(User.builder()
                .username("admin").fullName("System Administrator")
                .email("admin@erp.com")
                .password(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN).active(true).build());

        userRepository.save(User.builder()
                .username("sales1").fullName("Ravi Kumar")
                .email("ravi@erp.com")
                .password(passwordEncoder.encode("sales123"))
                .role(User.Role.SALES_EXECUTIVE).active(true).build());

        userRepository.save(User.builder()
                .username("purchase1").fullName("Priya Sharma")
                .email("priya@erp.com")
                .password(passwordEncoder.encode("purchase123"))
                .role(User.Role.PURCHASE_MANAGER).active(true).build());

        userRepository.save(User.builder()
                .username("inventory1").fullName("Arjun Singh")
                .email("arjun@erp.com")
                .password(passwordEncoder.encode("inventory123"))
                .role(User.Role.INVENTORY_MANAGER).active(true).build());

        userRepository.save(User.builder()
                .username("accountant1").fullName("Meena Patel")
                .email("meena@erp.com")
                .password(passwordEncoder.encode("account123"))
                .role(User.Role.ACCOUNTANT).active(true).build());
    }

    private void seedProducts() {
        if (productRepository.count() > 0) return;

        Object[][] products = {
            {"Laptop 15\" HD",    "LAPT-001", "Electronics",   45000.00,  20, 5},
            {"Wireless Mouse",    "MOUS-001", "Electronics",    1200.00,  80, 15},
            {"USB-C Hub 7-in-1",  "USBH-001", "Electronics",   2800.00,  35, 10},
            {"A4 Copier Paper",   "PAPR-001", "Stationery",     450.00, 200, 50},
            {"Ball Pen Blue Pk",  "PENB-001", "Stationery",      80.00, 500, 100},
            {"Office Chair",      "CHRM-001", "Furniture",     6500.00,  10, 3},
            {"Standing Desk",     "DSKM-001", "Furniture",    12000.00,   4, 2},
            {"Stapler Heavy",     "STPL-001", "Stationery",     350.00,  60, 15},
            {"HDMI Cable 1.8m",   "HDMI-001", "Electronics",    550.00,  90, 20},
            {"Webcam 1080p",      "WCAM-001", "Electronics",   3200.00,  15, 5},
        };

        for (Object[] p : products) {
            productRepository.save(Product.builder()
                    .name((String) p[0]).sku((String) p[1]).category((String) p[2])
                    .unitPrice(BigDecimal.valueOf((Double) p[3]))
                    .currentStock((Integer) p[4]).reorderLevel((Integer) p[5])
                    .unit("pcs").build());
        }
    }

    private void seedCustomers() {
        if (customerRepository.count() > 0) return;

        Object[][] customers = {
            {"Tech Solutions Pvt Ltd",   "techsol@email.com",    "9876543210", "12A, MG Road, Bangalore",    "29ABCDE1234F1Z5"},
            {"Sunrise Traders",          "sunrise@email.com",    "9845678901", "45, Anna Salai, Chennai",     "33FGHIJ5678G2Y6"},
            {"Global Imports Co.",       "globalimports@email.com","9812345670","8, Linking Road, Mumbai",    "27KLMNO9012H3X7"},
            {"Alpha Distributors",       "alpha@email.com",       "9934567801", "22, Karol Bagh, Delhi",      "07PQRST3456I4W8"},
            {"Greenfield Industries",    "greenfield@email.com",  "9967891230", "67, Industrial Area, Pune",  null},
        };

        for (Object[] c : customers) {
            customerRepository.save(Customer.builder()
                    .name((String) c[0]).email((String) c[1]).phone((String) c[2])
                    .address((String) c[3]).gstin((String) c[4]).build());
        }
    }

    private void seedSuppliers() {
        if (supplierRepository.count() > 0) return;

        Object[][] suppliers = {
            {"HP India Pvt Ltd",         "hp@supplier.com",      "1800419019", "Plot 14, Electronic City, Bangalore", "29AAAAA0000A1Z5", "Sales Team"},
            {"Dell Technologies",        "dell@supplier.com",    "1800425045", "Block B, DLF Cyber Hub, Gurgaon",    "06BBBBB1111B2Y6", "Enterprise Sales"},
            {"Stationery Warehouse",     "stat@supplier.com",    "9900112233", "Shop 7, Paper Market, Delhi",         "07CCCCC2222C3X7", "Mr. Ramesh"},
            {"Furniture World",          "furn@supplier.com",    "9811223344", "Factory Road, Pune Industrial Area",  null,              "Ms. Anjali"},
            {"Digital Accessories Hub",  "dac@supplier.com",     "9922334455", "IT Park, Hyderabad",                  "36DDDDD3333D4W8", "Mr. Venkat"},
        };

        for (Object[] s : suppliers) {
            supplierRepository.save(Supplier.builder()
                    .name((String) s[0]).email((String) s[1]).phone((String) s[2])
                    .address((String) s[3]).gstin((String) s[4]).contactPerson((String) s[5]).build());
        }
    }
}
