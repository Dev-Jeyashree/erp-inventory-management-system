# ERP System — Inventory & Sales Management
> Full-Stack | Java Spring Boot + React.js | JWT Auth | Role-Based Access

---

## 🏗️ Project Structure

```
erp-system/
├── backend/                  # Spring Boot REST API
│   ├── src/main/java/com/erp/
│   │   ├── config/           # Security, Swagger, DataInitializer
│   │   ├── controller/       # REST Controllers (8 modules)
│   │   ├── dto/              # Request/Response DTOs
│   │   ├── model/            # JPA Entities
│   │   ├── repository/       # Spring Data JPA Repositories
│   │   ├── security/         # JWT Filter, JwtUtil, UserDetails
│   │   └── service/          # Business Logic Services
│   └── src/test/             # JUnit + Mockito Unit Tests
├── frontend/                 # React.js UI
│   └── src/
│       ├── context/          # AuthContext (JWT state)
│       ├── services/         # Axios API calls
│       ├── components/       # Layout, Sidebar
│       ├── pages/            # All 9 page components
│       └── __tests__/        # Jest + RTL Tests
├── schema.sql                # Full MySQL schema + seed data
├── ERP_System_Postman_Collection.json
└── README.md
```

---

## ⚙️ Technology Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Backend    | Java 17, Spring Boot 3.2, Spring Security + JWT |
| ORM        | Spring Data JPA (Hibernate), MySQL 8            |
| API Docs   | Springdoc OpenAPI (Swagger UI)                  |
| PDF        | iTextPDF 5.5                                    |
| Frontend   | React 18, Material UI v5, Recharts              |
| Forms      | React Hook Form + Yup validation                |
| HTTP       | Axios with JWT interceptors                     |
| Routing    | React Router v6                                 |
| Testing    | JUnit 5, Mockito, Jest, React Testing Library   |

---

## 🚀 Quick Start

### Prerequisites
- Java 17+
- Node.js 18+
- MySQL 8.0+
- Maven 3.8+

---

### 1. Database Setup

```sql
-- Create database
CREATE DATABASE erp_db CHARACTER SET utf8mb4;

-- Run the schema file
mysql -u root -p erp_db < schema.sql
```

Or just start the Spring Boot app — **Hibernate auto-creates all tables** via `ddl-auto=update`, and the `DataInitializer` seeds demo data automatically.

---

### 2. Backend Setup

```bash
cd backend

# Update DB credentials in application.properties
spring.datasource.username=root
spring.datasource.password=your_password

# Run
./mvnw spring-boot:run
```

Backend runs at: **http://localhost:8080**
Swagger UI: **http://localhost:8080/swagger-ui.html**

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Username      | Password       | Role               |
|---------------|----------------|--------------------|
| `admin`       | `admin123`     | Admin              |
| `sales1`      | `sales123`     | Sales Executive    |
| `purchase1`   | `purchase123`  | Purchase Manager   |
| `inventory1`  | `inventory123` | Inventory Manager  |
| `accountant1` | `account123`   | Accountant         |

---

## 📋 API Modules

| Module           | Endpoints                                    |
|------------------|----------------------------------------------|
| Auth             | POST /auth/login, /auth/register             |
| Products         | GET/POST/PUT/DELETE /products                |
| Customers        | GET/POST/PUT/DELETE /customers               |
| Suppliers        | GET/POST/PUT/DELETE /suppliers               |
| Sales Orders     | GET/POST /sales-orders, PUT /{id}/status     |
| Purchase Orders  | GET/POST /purchase-orders, PUT /{id}/status  |
| GRN              | GET/POST /grns (auto-updates stock)          |
| Invoices         | GET/POST /invoices, GET /{id}/pdf (PDF)      |
| Dashboard        | /dashboard/sales-summary, stock-alerts etc.  |

---

## 🔑 Role-Based Access Control

| Module           | ADMIN | SALES | PURCHASE | INVENTORY | ACCOUNTANT |
|------------------|-------|-------|----------|-----------|------------|
| Products         | ✅    | ✅    | ✅       | ✅        | ❌         |
| Customers        | ✅    | ✅    | ❌       | ❌        | ❌         |
| Suppliers        | ✅    | ❌    | ✅       | ❌        | ❌         |
| Sales Orders     | ✅    | ✅    | ❌       | ❌        | ❌         |
| Purchase Orders  | ✅    | ❌    | ✅       | ❌        | ❌         |
| GRN              | ✅    | ❌    | ✅       | ✅        | ❌         |
| Invoices         | ✅    | ✅    | ❌       | ❌        | ✅         |
| Reports          | ✅    | ❌    | ❌       | ❌        | ✅         |
| Dashboard        | ✅    | ✅    | ✅       | ❌        | ❌         |

---

## 🧪 Running Tests

```bash
# Backend tests (JUnit + Mockito)
cd backend
./mvnw test

# Frontend tests (Jest + RTL)
cd frontend
npm test
```

---

## 🔄 Key Business Flows

### Sales Flow
1. **Create Customer** → 2. **Add Products** → 3. **Create Sales Order** (PENDING)
4. **Approve Order** (APPROVED) → 5. **Generate Invoice** (auto-calculates 18% GST)
6. **Dispatch Order** → 7. **Mark Invoice as PAID** → 8. **Download PDF Invoice**

### Purchase & Inventory Flow
1. **Add Supplier** → 2. **Create Purchase Order** (ORDERED)
3. **Create GRN** → Stock automatically updated for each received item
4. **PO status** → auto-set to RECEIVED

---

## 📊 Dashboard Features
- Sales revenue trend (last 6 months — Area Chart)
- Top selling products (Bar Chart + Table)
- Revenue by product (Pie Chart)
- Low stock alerts with reorder level indicators
- Monthly order count chart
- KPI cards: Sales this month, Total orders, Purchases, Stock alerts

---

## 📄 PDF Invoice
- Auto-generated from approved sales orders
- Includes: Company info, Customer details, Itemized table, GST breakdown
- Download via `GET /api/invoices/{id}/pdf`
- Frontend download button triggers browser save dialog

---

## 🌐 Swagger UI
Visit: `http://localhost:8080/swagger-ui.html`
- All endpoints documented with request/response schemas
- Authorize with JWT via the **Authorize** button (paste Bearer token)

---

## 📬 Postman Collection
Import `ERP_System_Postman_Collection.json` into Postman.
1. Run **Login (Admin)** — token is auto-saved to collection variable
2. All other requests use `{{token}}` automatically

---

## ⚡ Optional Enhancements (Not Implemented)
- Email notifications on order status change
- QR code on invoices
- Excel/CSV export
- Role-based dashboard graphs per user
- Mobile PWA

---

*Built with ❤️ using Java Spring Boot + React.js*
