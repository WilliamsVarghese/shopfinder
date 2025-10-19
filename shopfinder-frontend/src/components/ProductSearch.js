import React, { useState } from "react";
import { PRODUCT_ENDPOINTS } from "../config";

export default function ProductSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    setError(null);
    setLoading(true);
    try {
      let resp = await fetch(PRODUCT_ENDPOINTS.SEARCH(query));
      if (!resp.ok) throw new Error("Server returned " + resp.status);
      const data = await resp.json();
      setResults(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-blue-600 mb-4">🔎 Search Products</h1>

      <div className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search product name (e.g. Rice)"
          className="flex-1 border rounded p-2"
        />
        <button onClick={handleSearch} className="bg-blue-500 text-white px-4 py-2 rounded">
          Search
        </button>
      </div>

      {loading && <p className="mt-4">Loading…</p>}
      {error && <p className="mt-4 text-red-600">Error: {error}</p>}

      <div className="mt-6 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((item) => (
          <div key={item.id} className="p-4 border rounded shadow-sm hover:shadow-md">
            <h3 className="font-semibold">{item.name}</h3>
            <p className="text-sm">Price: ₹{item.price}</p>
            <p className="text-sm">Available: {item.available ? "Yes" : "No"}</p>
            {/* backend maps Mongo field "shop" into Java property shopkeeper; in API responses that becomes item.shopkeeper */}
            <p className="text-sm">Shop: {item.shopkeeper || item.shop || "—"}</p>
          </div>
        ))}
        {results.length === 0 && !loading && <p className="mt-4 text-gray-600">No results found.</p>}
      </div>
    </div>
  );
}
