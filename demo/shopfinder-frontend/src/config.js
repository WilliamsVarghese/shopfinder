// Backend API configuration - configurable via environment variable for Netlify/CRA
export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8080/api";

// Auth endpoints
export const AUTH_ENDPOINTS = {
    LOGIN: `${API_URL}/auth/login`,
    REGISTER_STEP1: `${API_URL}/auth/register-step1`,
    REGISTER_STEP2: `${API_URL}/auth/register-step2`,
};

// Product endpoints
export const PRODUCT_ENDPOINTS = {
    GET_ALL: `${API_URL}/products`,
    GET_BY_SHOP: (shopName) => `${API_URL}/products/shop/${shopName}`,
    CREATE: `${API_URL}/products`,
    UPDATE: (id) => `${API_URL}/products/${id}`,
    DELETE: (id) => `${API_URL}/products/${id}`,
};