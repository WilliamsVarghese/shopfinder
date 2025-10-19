import { handleLogin, getShopProducts } from '../services/api';

// In your login component
const LoginComponent = () => {
    const onSubmit = async (e) => {
        e.preventDefault();
        try {
            const credentials = {
                username: username,
                password: password
            };
            const result = await handleLogin(credentials);
            if (result.id) {
                // Login successful
                // Store user data and redirect
            }
        } catch (error) {
            // Handle error
        }
    };
    // ... rest of your component
};

// In your products component
const ProductsComponent = () => {
    useEffect(() => {
        const loadProducts = async () => {
            try {
                const shopName = "yourShopName"; // Get from user context/state
                const products = await getShopProducts(shopName);
                // Update your state with products
            } catch (error) {
                // Handle error
            }
        };
        loadProducts();
    }, []);
    // ... rest of your component
};