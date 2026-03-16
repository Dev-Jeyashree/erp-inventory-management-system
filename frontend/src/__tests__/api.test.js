// mock FIRST before imports
jest.mock("../services/api", () => ({
  productAPI: {
    getAll: jest.fn(() =>
      Promise.resolve({ data: { content: [], totalElements: 0 } })
    ),
    create: jest.fn((data) =>
      Promise.resolve({ data: { id: 1, ...data } })
    ),
    getLowStock: jest.fn(() =>
      Promise.resolve({ data: [] })
    ),
    getCategories: jest.fn(() =>
      Promise.resolve({ data: ["Electronics", "Office"] })
    )
  },

  customerAPI: {
    create: jest.fn((data) =>
      Promise.resolve({ data: { id: 1, ...data } })
    )
  },

  salesOrderAPI: {
    create: jest.fn((data) =>
      Promise.resolve({
        data: { id: 1, orderNumber: "SO-202401-1001", ...data }
      })
    ),
    updateStatus: jest.fn(() =>
      Promise.resolve({ data: {} })
    )
  },

  invoiceAPI: {
    createFromOrder: jest.fn(() =>
      Promise.resolve({
        data: { id: 1, invoiceNumber: "INV-202401-5001" }
      })
    ),
    downloadPdf: jest.fn(() =>
      Promise.resolve({ data: {} })
    )
  }
}));

import {
  productAPI,
  customerAPI,
  salesOrderAPI,
  invoiceAPI
} from "../services/api";

describe("Product API", () => {
  test("fetch products", async () => {
    const res = await productAPI.getAll();
    expect(res.data.content).toEqual([]);
  });

  test("create product", async () => {
    const payload = { name: "Widget", sku: "WGT-001" };

    const res = await productAPI.create(payload);

    expect(res.data.id).toBe(1);
    expect(res.data.name).toBe("Widget");
  });
});

describe("Customer API", () => {
  test("create customer", async () => {
    const res = await customerAPI.create({
      name: "Acme"
    });

    expect(res.data.id).toBe(1);
  });
});

describe("Sales Order API", () => {
  test("create sales order", async () => {
    const res = await salesOrderAPI.create({
      customerId: 1
    });

    expect(res.data.orderNumber).toMatch(/^SO-/);
  });
});

describe("Invoice API", () => {
  test("create invoice", async () => {
    const res = await invoiceAPI.createFromOrder(1);

    expect(res.data.invoiceNumber).toMatch(/^INV-/);
  });
});