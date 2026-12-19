export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8080/api";

export const AUTH_ENDPOINTS = {
  LOGIN: `${API_URL}/auth/login`,
  REGISTER: `${API_URL}/auth/register`,
  REGISTER_STEP1: `${API_URL}/auth/register-step1`,
  REGISTER_STEP2: `${API_URL}/auth/register-step2`,
  ME: `${API_URL}/auth/me`,
  DEMO_ACCOUNTS: `${API_URL}/auth/demo-accounts`,
};

export const PRODUCT_ENDPOINTS = {
  BASE: `${API_URL}/products`,
  GET_ALL: `${API_URL}/products`,
  MY: `${API_URL}/products/my`,
  GET_BY_SHOP: (shopName) => `${API_URL}/products/shop/${encodeURIComponent(shopName)}`,
  CREATE: `${API_URL}/products`,
  UPDATE: (id) => `${API_URL}/products/${encodeURIComponent(id)}`,
  DELETE: (id) => `${API_URL}/products/${encodeURIComponent(id)}`,
  SEARCH: (name) => `${API_URL}/products/search?name=${encodeURIComponent(name)}`,
};

export const SHOPKEEPER_ENDPOINTS = {
  BASE: `${API_URL}/shopkeepers`,
  GET_ALL: `${API_URL}/shopkeepers`,
  GET_BY_NAME: (name) => `${API_URL}/shopkeepers/${encodeURIComponent(name)}`,
  SEARCH: (location) => `${API_URL}/shopkeepers/search?location=${encodeURIComponent(location)}`,
};

export const CHAT_ENDPOINTS = {
  SEND: `${API_URL}/chat`,
  STATUS: `${API_URL}/chat/status`,
};

export const GROCERY_CATEGORIES = [
  "All",
  "Fruits & Vegetables",
  "Dairy & Bakery",
  "Grains & Staples",
  "Beverages",
  "Snacks",
  "Household",
];
