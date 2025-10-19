import React, { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function ShopList() {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShops = async () => {
      try {
  const res = await fetch(`${API_URL}/shopkeepers`); // or your endpoint
        const data = await res.json();
        setShops(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchShops();
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">🏬 Shops</h2>
      {loading ? (
        <p>Loading shops…</p>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
          {shops.map((s) => (
            <div key={s.id || s._id} className="p-4 border rounded">
              <h3 className="font-semibold">{s.name}</h3>
              <p className="text-sm">Address: {s.address || s.location}</p>
              <p className="text-sm">Phone: {s.phone || "—"}</p>
              <p className="text-sm">Email: {s.email || "—"}</p>
            </div>
          ))}
          {shops.length === 0 && <p>No shops found.</p>}
        </div>
      )}
    </div>
  );
}
