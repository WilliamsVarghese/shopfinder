// shopkeeperdashboard.js

import React, { useState, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import ReturnHomeButton from "./common/ReturnHomeButton";
import Navbar from "./common/Navbar";
import { PRODUCT_ENDPOINTS } from "../config";

const API_BASE_URL = PRODUCT_ENDPOINTS.BASE;

const ShopkeeperDashboard = () => {
    // 1. State Management
    const location = useLocation();
    const { username } = location.state || { username: 'Shopkeeper' };
    
    const [products, setProducts] = useState([]);
    const [newProduct, setNewProduct] = useState({ 
        name: "", 
        price: "", 
        availability: "Available",  // Changed from "availability" to match backend
        shopName: ""  // Added shopName field
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 2. API Calls
    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            // Updated endpoint to match backend
            const response = await fetch(`${API_BASE_URL}/shop/${username}`);
            
            if (response.ok) {
                const data = await response.json();
                // Ensure all products have a default availability
                const normalizedData = data.map(product => ({
                    ...product,
                    availability: product.availability || "Available"
                }));
                setProducts(normalizedData);
                setError('');
            } else {
                setError('Failed to fetch products from the server.');
            }
        } catch (err) {
            setError('Connection error. Could not reach the backend server.');
            setProducts([]); // Clear products on error
        } finally {
            setLoading(false);
        }
    }, [username]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleAddProduct = async (e) => {
        e.preventDefault(); // Added to prevent form submission
        if (!newProduct.name || !newProduct.price) {
            setError('Please enter both name and price.');
            return;
        }
        setError('');

        const productToAdd = {
            ...newProduct,
            price: parseFloat(newProduct.price),
            shopName: username, // Ensure shopName is set
            availability: newProduct.availability || "Available" // Ensure availability is set
        };

        try {
            const response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productToAdd),
            });

            if (response.ok) {
                await fetchProducts(); // Refresh the list
                setNewProduct({ 
                    name: "", 
                    price: "", 
                    availability: "Available",
                    shopName: ""
                });
            } else {
                const errorText = await response.text();
                setError(`Failed to add product: ${errorText}`);
            }
        } catch (err) {
            setError('Connection error while adding product.');
        }
    };

    const toggleAvailability = async (productToUpdate) => {
        const newAvailability = productToUpdate.availability === 'Available' ? 'Out of Stock' : 'Available';

        const updatedProduct = {
            ...productToUpdate,
            availability: newAvailability
        };

        try {
            // Updated endpoint to match backend
            const response = await fetch(`${API_BASE_URL}/${productToUpdate.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedProduct),
            });

            if (response.ok) {
                // Update local state immediately for better UX
                setProducts(products.map(p => 
                    p.id === productToUpdate.id ? { ...p, availability: newAvailability } : p
                ));
            } else {
                const errorText = await response.text();
                setError(`Failed to update availability: ${errorText}`);
                await fetchProducts(); // Refresh list if update failed
            }
        } catch (err) {
            setError('Connection error while toggling availability.');
            await fetchProducts(); // Refresh list on error
        }
    };

    // 3. Render UI
    return (
        <>
            <Navbar />
            <ReturnHomeButton />
            <div className="p-6">
                <h1 className="text-xl font-bold mb-4">Welcome, {username}!</h1>
                <h2 className="text-lg font-semibold mb-4">Product Management Dashboard</h2>
                
                {error && <p className="text-red-500 mb-4">{error}</p>}
                
                {/* Add Product Form */}
                <form onSubmit={handleAddProduct} className="mb-6 border p-4 rounded-lg bg-gray-50">
                    <h3 className="font-semibold mb-2">Add New Product</h3>
                    <input
                        type="text"
                        placeholder="Product Name"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        className="border p-2 mr-2 mb-2 w-48"
                        required
                    />
                    <input
                        type="number"
                        placeholder="Price (e.g., 99.99)"
                        value={newProduct.price}
                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                        className="border p-2 mr-2 mb-2 w-32"
                        required
                        min="0"
                        step="0.01"
                    />
                    <select
                        value={newProduct.availability}
                        onChange={(e) => setNewProduct({ ...newProduct, availability: e.target.value })}
                        className="border p-2 mr-2 mb-2"
                    >
                        <option value="Available">Available</option>
                        <option value="Out of Stock">Out of Stock</option>
                    </select>
                    <button 
                        type="submit"
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                        Add Product
                    </button>
                </form>

                {/* Product List */}
                <h3 className="font-semibold mb-2">My Products</h3>
                {loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products added yet.</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {products.map((p) => (
                            <li key={p.id} className="flex items-center justify-between py-3">
                                <div>
                                    <strong className="block">{p.name}</strong>
                                    <span className="text-gray-600">₹{p.price.toFixed(2)}</span>
                                    <span className={`ml-2 px-2 py-1 rounded-full text-sm ${
                                        p.availability === 'Available' 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        {p.availability}
                                    </span>
                                    <span className="text-sm text-gray-500 ml-2">Shop: {p.shopName}</span>
                                </div>
                                <button
                                    onClick={() => toggleAvailability(p)}
                                    className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
                                >
                                    {p.availability === 'Available' ? "Mark Out of Stock" : "Mark Available"}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
};

export default ShopkeeperDashboard;