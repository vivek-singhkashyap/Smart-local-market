const API_BASE_URL = "http://localhost:8080/api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  login: async (email, password) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  register: async (payload) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.text();
  },

  getNearbyShops: async (type = "RETAIL", lat = 12.9716, lng = 77.5946) => {
    const res = await fetch(
      `${API_BASE_URL}/shops/public?type=${type}&lat=${lat}&lng=${lng}`,
      { headers: getHeaders() }
    );
    if (!res.ok) throw new Error("Failed to load shops");
    return res.json();
  },

  registerShop: async (shopData) => {
    const res = await fetch(`${API_BASE_URL}/shops`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(shopData),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  getProductsByShop: async (shopId) => {
    const res = await fetch(`${API_BASE_URL}/products/shop/${shopId}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to load products");
    return res.json();
  },

  addProduct: async (productPayload) => {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(productPayload),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  updateProduct: async (productId, productPayload) => {
    const res = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(productPayload),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  deleteProduct: async (productId) => {
    const res = await fetch(`${API_BASE_URL}/products/${productId}`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.text();
  },

  calculatePrice: async (productId, requestedQuantity, requestedUnit) => {
    const res = await fetch(`${API_BASE_URL}/products/calculate-price`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ productId, requestedQuantity, requestedUnit }),
    });
    if (!res.ok) throw new Error("Failed to calculate price");
    return res.json();
  },

  checkout: async (checkoutRequest) => {
    const res = await fetch(`${API_BASE_URL}/orders/checkout`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(checkoutRequest),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  getMyOrders: async () => {
    const res = await fetch(`${API_BASE_URL}/orders/my-orders`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch orders");
    return res.json();
  },

  getShopOrders: async (shopId) => {
    const res = await fetch(`${API_BASE_URL}/orders/shop/${shopId}`, {
      headers: getHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch shop orders");
    return res.json();
  },

  updateOrderStatus: async (orderId, status) => {
    const res = await fetch(
      `${API_BASE_URL}/orders/${orderId}/status?status=${status}`,
      {
        method: "PATCH",
        headers: getHeaders(),
      }
    );
    if (!res.ok) throw new Error("Failed to update status");
    return res.json();
  },
};