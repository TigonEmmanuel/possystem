import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function AdminPrices() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: 0,
    quantity: 0,
  });

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => {
    fetch();
  }, []);

  const create = async () => {
    await API.post("/products", newProduct);
    setNewProduct({ name: "", price: 0, quantity: 0 });
    fetch();
  };

  const del = async (id) => {
    await API.delete(`/products/${id}`);
    fetch();
  };

  const update = async (p) => {
    await API.put(`/products/${p.id}`, p);
    fetch();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Price Management</h2>
      {loading && <p>Loading...</p>}
      <div style={{ marginBottom: 12 }}>
        <input
          placeholder="Name"
          value={newProduct.name}
          onChange={(e) =>
            setNewProduct({ ...newProduct, name: e.target.value })
          }
        />
        <input
          type="number"
          placeholder="Price"
          value={newProduct.price}
          onChange={(e) =>
            setNewProduct({ ...newProduct, price: parseFloat(e.target.value) })
          }
        />
        <input
          type="number"
          placeholder="Qty"
          value={newProduct.quantity}
          onChange={(e) =>
            setNewProduct({
              ...newProduct,
              quantity: parseInt(e.target.value || 0),
            })
          }
        />
        <button
          style={{ backgroundColor: "green", color: "white" }}
          onClick={create}
        >
          Create
        </button>
      </div>
      <table style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>
                <input
                  value={p.name}
                  onChange={(e) => (p.name = e.target.value)}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={p.price}
                  onChange={(e) => (p.price = parseFloat(e.target.value))}
                />
              </td>
              <td>
                <input
                  type="number"
                  value={p.quantity}
                  onChange={(e) => (p.quantity = parseInt(e.target.value || 0))}
                />
              </td>
              <td>
                <button
                  style={{ backgroundColor: "green", color: "white" }}
                  onClick={() => update(p)}
                >
                  Save
                </button>
                <button
                  style={{ backgroundColor: "red", color: "white" }}
                  onClick={() => del(p.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
