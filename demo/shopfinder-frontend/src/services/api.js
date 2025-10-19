import { AUTH_ENDPOINTS, PRODUCT_ENDPOINTS } from '../config';

// Example login function
const handleLogin = async (credentials) => {
    try {
        const response = await fetch(AUTH_ENDPOINTS.LOGIN, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials)
        });
        return await response.json();
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
};

// Example get products function
const getShopProducts = async (shopName) => {
    try {
        const response = await fetch(PRODUCT_ENDPOINTS.GET_BY_SHOP(shopName));
        return await response.json();
    } catch (error) {
        console.error('Error fetching products:', error);
        throw error;
    }
};

export { handleLogin, getShopProducts };