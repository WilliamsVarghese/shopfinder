import React, { useState } from 'react';
import { PRODUCT_ENDPOINTS } from '../config';
import ReturnHomeButton from './common/ReturnHomeButton';
import Navbar from './common/Navbar';

function UserPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sortOrder, setSortOrder] = useState('none');

    const handleSearch = async () => {
        if (!searchTerm.trim()) {
            setError('Please enter a product name.');
            setProducts([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch(PRODUCT_ENDPOINTS.SEARCH(searchTerm));
            if (!response.ok) throw new Error('Error fetching data');
            const data = await response.json();
            // Ensure all products have required fields
            const normalizedData = data.map(product => ({
                ...product,
                availability: product.availability || "Available",
                shopName: product.shopName || "Unknown Shop"
            }));
            setProducts(normalizedData);
        } catch (err) {
            setError('Failed to fetch products. Check if backend is running.');
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSort = () => {
        const newOrder = sortOrder === 'none' ? 'asc' : 
                        sortOrder === 'asc' ? 'desc' : 'none';
        setSortOrder(newOrder);
        
        if (newOrder === 'none') {
            if (!searchTerm.trim()) {
                setProducts([]);
                setError('Please enter a product name.');
            } else {
                handleSearch();
            }
            return;
        }

        const sorted = [...products].sort((a, b) => {
            const diff = a.price - b.price;
            return newOrder === 'asc' ? diff : -diff;
        });
        setProducts(sorted);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
            <Navbar />
            <ReturnHomeButton />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Product Search</h1>
                    
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <div className="flex-1">
                            <input
                                type="text"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                aria-label="Search products"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={handleSearch}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                                aria-label="Search"
                            >
                                Search
                            </button>
                            <button 
                                onClick={handleSort}
                                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                                aria-label={`Sort by price ${sortOrder === 'none' ? '' : sortOrder === 'asc' ? 'ascending' : 'descending'}`}
                            >
                                {sortOrder === 'none' ? 'Sort by Price' : 
                                sortOrder === 'asc' ? '↑ Price (Low to High)' : 
                                '↓ Price (High to Low)'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="p-4 mb-6 bg-red-50 border-l-4 border-red-500 text-red-700 rounded" role="alert">
                            {error}
                        </div>
                    )}
                    
                    {loading ? (
                        <div className="flex justify-center items-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : products.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            {searchTerm.trim() ? 'No products found. Try searching for something else!' : 'Enter a product name to search'}
                        </div>
                    ) : (
                        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                            {products.map((product) => (
                                <div key={product.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                                    <div className="p-6">
                                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{product.name}</h3>
                                        <p className="text-3xl font-bold text-gray-900 mb-4">
                                            ₹{product.price.toFixed(2)}
                                        </p>
                                        <p className="text-gray-600 mb-4">
                                            <span className="font-medium">Shop:</span> {product.shopName}
                                        </p>
                                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                                            product.availability === 'Available' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            {product.availability}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default UserPage;
