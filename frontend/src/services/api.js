import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json"
  }
});

/* AUTH */
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data)
};

/*ProductAPI*/
export const productAPI = {
  getAll: () => api.get("/products"),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  getLowStock: () => api.get("/products/low-stock"),
  getCategories: () => api.get("/products/categories")
};

/* CUSTOMERS */
export const customerAPI = {
  getAll: () => api.get("/customers"),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post("/customers", data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`)
};

/* SUPPLIERS */
export const supplierAPI = {
  getAll: () => api.get("/suppliers"),
  getById: (id) => api.get(`/suppliers/${id}`),
  create: (data) => api.post("/suppliers", data),
  update: (id, data) => api.put(`/suppliers/${id}`, data),
  delete: (id) => api.delete(`/suppliers/${id}`)
};

/* SALES ORDERS */
export const salesOrderAPI = {
  getAll: () => api.get("/sales-orders"),
  getById: (id) => api.get(`/sales-orders/${id}`),
  create: (data) => api.post("/sales-orders", data),
  updateStatus: (id, status) =>
    api.put(`/sales-orders/${id}/status`, null, { params: { status } })
};

/* PURCHASE ORDERS */
export const purchaseOrderAPI = {
  getAll: () => api.get("/purchase-orders"),
  getById: (id) => api.get(`/purchase-orders/${id}`),
  create: (data) => api.post("/purchase-orders", data),
  updateStatus: (id, status) =>
    api.put(`/purchase-orders/${id}/status`, null, { params: { status } })
};

/* GRN */
export const grnAPI = {
  getAll: () => api.get("/grns"),
  getById: (id) => api.get(`/grns/${id}`),
  create: (data) => api.post("/grns", data)
};

/* INVOICE */
export const invoiceAPI = {
  getAll: () => api.get("/invoices"),
  getById: (id) => api.get(`/invoices/${id}`),
  createFromOrder: (salesOrderId) =>
    api.post(`/invoices/from-order/${salesOrderId}`),
  updateStatus: (id, status) =>
    api.put(`/invoices/${id}/status`, null, { params: { status } }),
  downloadPdf: (id) =>
    api.get(`/invoices/${id}/pdf`, { responseType: "blob" })
};

/* DASHBOARD */
export const dashboardAPI = {
  getSalesSummary: () => api.get("/dashboard/sales-summary"),
  getPurchaseSummary: () => api.get("/dashboard/purchase-summary"),
  getStockAlerts: () => api.get("/dashboard/stock-alerts"),
  getTopProducts: () => api.get("/dashboard/top-products")
};

export default api;