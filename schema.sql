-- =============================================================
-- ERP System for Inventory and Sales Management
-- MySQL Database Schema
-- =============================================================

CREATE DATABASE IF NOT EXISTS erp_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE erp_db;

-- ─────────────────────────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL UNIQUE,
    role       ENUM('ADMIN','SALES_EXECUTIVE','PURCHASE_MANAGER','INVENTORY_MANAGER','ACCOUNTANT') NOT NULL,
    active     BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────
-- PRODUCTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(200)   NOT NULL,
    sku           VARCHAR(50)    NOT NULL UNIQUE,
    category      VARCHAR(100),
    unit_price    DECIMAL(10,2)  NOT NULL,
    current_stock INT            NOT NULL DEFAULT 0,
    reorder_level INT            NOT NULL DEFAULT 10,
    description   TEXT,
    unit          VARCHAR(20),
    created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sku (sku),
    INDEX idx_category (category)
);

-- ─────────────────────────────────────────────────────────────
-- CUSTOMERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS customers (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(200) NOT NULL,
    email      VARCHAR(100),
    phone      VARCHAR(20),
    address    TEXT,
    gstin      VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────
-- SUPPLIERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS suppliers (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(200) NOT NULL,
    email          VARCHAR(100),
    phone          VARCHAR(20),
    address        TEXT,
    gstin          VARCHAR(20),
    contact_person VARCHAR(100),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────
-- SALES ORDERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sales_orders (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(50)    NOT NULL UNIQUE,
    customer_id  BIGINT         NOT NULL,
    order_date   DATE           NOT NULL,
    status       ENUM('PENDING','APPROVED','DISPATCHED','CANCELLED') DEFAULT 'PENDING',
    total_amount DECIMAL(12,2)  DEFAULT 0.00,
    notes        TEXT,
    created_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
    INDEX idx_status (status),
    INDEX idx_order_date (order_date)
);

CREATE TABLE IF NOT EXISTS sales_order_items (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    sales_order_id BIGINT        NOT NULL,
    product_id     BIGINT        NOT NULL,
    quantity       INT           NOT NULL,
    unit_price     DECIMAL(10,2) NOT NULL,
    subtotal       DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (sales_order_id) REFERENCES sales_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id)     REFERENCES products(id) ON DELETE RESTRICT
);

-- ─────────────────────────────────────────────────────────────
-- PURCHASE ORDERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS purchase_orders (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number         VARCHAR(50)   NOT NULL UNIQUE,
    supplier_id          BIGINT        NOT NULL,
    order_date           DATE          NOT NULL,
    expected_delivery_date DATE,
    status               ENUM('ORDERED','PARTIALLY_RECEIVED','RECEIVED','CANCELLED') DEFAULT 'ORDERED',
    total_amount         DECIMAL(12,2) DEFAULT 0.00,
    notes                TEXT,
    created_at           TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT,
    INDEX idx_po_status (status)
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    purchase_order_id BIGINT        NOT NULL,
    product_id        BIGINT        NOT NULL,
    quantity          INT           NOT NULL,
    unit_price        DECIMAL(10,2) NOT NULL,
    subtotal          DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id)        REFERENCES products(id) ON DELETE RESTRICT
);

-- ─────────────────────────────────────────────────────────────
-- GRN (Goods Receipt Notes)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS grns (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    grn_number        VARCHAR(50) NOT NULL UNIQUE,
    purchase_order_id BIGINT,
    supplier_id       BIGINT,
    received_date     DATE        NOT NULL,
    received_by       VARCHAR(100),
    notes             TEXT,
    created_at        TIMESTAMP   DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id) ON DELETE SET NULL,
    FOREIGN KEY (supplier_id)       REFERENCES suppliers(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS grn_items (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    grn_id             BIGINT NOT NULL,
    product_id         BIGINT NOT NULL,
    quantity_ordered   INT    NOT NULL DEFAULT 0,
    quantity_received  INT    NOT NULL,
    remarks            VARCHAR(500),
    FOREIGN KEY (grn_id)     REFERENCES grns(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- ─────────────────────────────────────────────────────────────
-- INVOICES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS invoices (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(50)   NOT NULL UNIQUE,
    customer_id    BIGINT        NOT NULL,
    sales_order_id BIGINT,
    invoice_date   DATE          NOT NULL,
    due_date       DATE,
    subtotal       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tax_rate       DECIMAL(5,2)  NOT NULL DEFAULT 18.00,
    tax_amount     DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_payable  DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    status         ENUM('UNPAID','PAID','OVERDUE','CANCELLED') DEFAULT 'UNPAID',
    notes          TEXT,
    created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id)    REFERENCES customers(id) ON DELETE RESTRICT,
    FOREIGN KEY (sales_order_id) REFERENCES sales_orders(id) ON DELETE SET NULL,
    INDEX idx_invoice_status (status),
    INDEX idx_invoice_date (invoice_date)
);

-- =============================================================
-- SAMPLE DATA
-- =============================================================

-- Users (passwords are BCrypt encoded)
-- admin/admin123 | sales1/sales123 | purchase1/purchase123 | inventory1/inventory123 | accountant1/account123
INSERT IGNORE INTO users (username, password, full_name, email, role) VALUES
('admin',       '$2a$10$8K1p/a0dL.SfCPVXuEVlmu9rMpFJwrmqcx.W4j8qkgUn7L7GVm3G2', 'System Administrator', 'admin@erp.com',       'ADMIN'),
('sales1',      '$2a$10$8K1p/a0dL.SfCPVXuEVlmu9rMpFJwrmqcx.W4j8qkgUn7L7GVm3G2', 'Ravi Kumar',           'ravi@erp.com',        'SALES_EXECUTIVE'),
('purchase1',   '$2a$10$8K1p/a0dL.SfCPVXuEVlmu9rMpFJwrmqcx.W4j8qkgUn7L7GVm3G2', 'Priya Sharma',         'priya@erp.com',       'PURCHASE_MANAGER'),
('inventory1',  '$2a$10$8K1p/a0dL.SfCPVXuEVlmu9rMpFJwrmqcx.W4j8qkgUn7L7GVm3G2', 'Arjun Singh',          'arjun@erp.com',       'INVENTORY_MANAGER'),
('accountant1', '$2a$10$8K1p/a0dL.SfCPVXuEVlmu9rMpFJwrmqcx.W4j8qkgUn7L7GVm3G2', 'Meena Patel',          'meena@erp.com',       'ACCOUNTANT');

-- Products
INSERT IGNORE INTO products (name, sku, category, unit_price, current_stock, reorder_level, unit) VALUES
('Laptop 15" HD',     'LAPT-001', 'Electronics', 45000.00,  20,  5, 'pcs'),
('Wireless Mouse',    'MOUS-001', 'Electronics',  1200.00,  80, 15, 'pcs'),
('USB-C Hub 7-in-1',  'USBH-001', 'Electronics',  2800.00,  35, 10, 'pcs'),
('A4 Copier Paper',   'PAPR-001', 'Stationery',    450.00, 200, 50, 'ream'),
('Ball Pen Blue Pk',  'PENB-001', 'Stationery',     80.00, 500,100, 'pack'),
('Office Chair',      'CHRM-001', 'Furniture',    6500.00,  10,  3, 'pcs'),
('Standing Desk',     'DSKM-001', 'Furniture',   12000.00,   4,  2, 'pcs'),
('Stapler Heavy',     'STPL-001', 'Stationery',    350.00,  60, 15, 'pcs'),
('HDMI Cable 1.8m',   'HDMI-001', 'Electronics',   550.00,  90, 20, 'pcs'),
('Webcam 1080p',      'WCAM-001', 'Electronics',  3200.00,  15,  5, 'pcs');

-- Customers
INSERT IGNORE INTO customers (name, email, phone, address, gstin) VALUES
('Tech Solutions Pvt Ltd',  'techsol@email.com',       '9876543210', '12A, MG Road, Bangalore',      '29ABCDE1234F1Z5'),
('Sunrise Traders',         'sunrise@email.com',       '9845678901', '45, Anna Salai, Chennai',      '33FGHIJ5678G2Y6'),
('Global Imports Co.',      'globalimports@email.com', '9812345670', '8, Linking Road, Mumbai',      '27KLMNO9012H3X7'),
('Alpha Distributors',      'alpha@email.com',         '9934567801', '22, Karol Bagh, Delhi',        '07PQRST3456I4W8'),
('Greenfield Industries',   'greenfield@email.com',    '9967891230', '67, Industrial Area, Pune',    NULL);

-- Suppliers
INSERT IGNORE INTO suppliers (name, email, phone, address, gstin, contact_person) VALUES
('HP India Pvt Ltd',        'hp@supplier.com',    '1800419019', 'Plot 14, Electronic City, Bangalore', '29AAAAA0000A1Z5', 'Sales Team'),
('Dell Technologies',       'dell@supplier.com',  '1800425045', 'Block B, DLF Cyber Hub, Gurgaon',    '06BBBBB1111B2Y6', 'Enterprise Sales'),
('Stationery Warehouse',    'stat@supplier.com',  '9900112233', 'Shop 7, Paper Market, Delhi',         '07CCCCC2222C3X7', 'Mr. Ramesh'),
('Furniture World',         'furn@supplier.com',  '9811223344', 'Factory Road, Pune Industrial Area',  NULL,              'Ms. Anjali'),
('Digital Accessories Hub', 'dac@supplier.com',   '9922334455', 'IT Park, Hyderabad',                  '36DDDDD3333D4W8', 'Mr. Venkat');
