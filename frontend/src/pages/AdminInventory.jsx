import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function AdminInventory() {
  const [products, setProducts] = useState([]);

  const fetch = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (e) {}
  };
  useEffect(() => {
    fetch();
  }, []);

  const updateQty = async (p, qty) => {
    await API.put(`/products/${p.id}`, { ...p, quantity: qty });
    fetch();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Inventory Management</h2>
      <table style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Qty</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.quantity}</td>
              <td>
                <button onClick={() => updateQty(p, p.quantity + 1)}>+1</button>
                <button
                  onClick={() => updateQty(p, Math.max(0, p.quantity - 1))}
                >
                  -1
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
