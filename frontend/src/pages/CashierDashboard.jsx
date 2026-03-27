import { useEffect, useState } from "react";
import API from "../services/api";

function CashierDashboard() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setError(null);
        const res = await API.get("/products");
        setProducts(res.data || []);
      } catch (err) {
        console.error("Failed to load products:", err);
        setError(err.response?.data || err.message || String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const getAvailable = (product) => {
    const inCart = cart.find((c) => c.id === product.id);
    const reserved = inCart ? inCart.quantity : 0;
    const total = Number(product.quantity) || 0;
    return Math.max(0, total - reserved);
  };

  const addToCart = (product) => {
    const available = getAvailable(product);
    if (available <= 0) {
      alert("Cannot add: not enough stock available");
      return;
    }

    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      setCart(
        cart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const checkout = async () => {
    if (cart.length === 0) return;
    setError(null);
    setCheckoutLoading(true);
    try {
      // fetch latest products to validate stock
      const prodRes = await API.get("/products");
      const latest = prodRes.data || [];
      const stockMap = new Map(
        latest.map((p) => [p.id, Number(p.quantity) || 0]),
      );

      // check each cart item against latest stock
      const insufficient = cart.filter(
        (c) => (stockMap.get(c.id) || 0) < c.quantity,
      );
      if (insufficient.length > 0) {
        const names = insufficient.map((i) => i.name).join(", ");
        setError(`Insufficient stock for: ${names}. Please adjust quantities.`);
        setCheckoutLoading(false);
        return;
      }

      // Build payload expected by backend: List<SaleItem> with product { id } and quantity
      const items = cart.map((c) => ({
        product: { id: c.id },
        quantity: c.quantity,
      }));
      const res = await API.post("/sales", items);

      // on success, clear cart and update products from latest
      setCart([]);
      setProducts(latest.map((p) => ({ ...p })));
      alert("Sale recorded successfully (ID: " + (res.data.id || "-") + ")");
    } catch (err) {
      console.error("Checkout failed:", err);
      if (err.response?.status === 403) {
        setError(
          "Permission denied: your account cannot perform this action. Please ensure you're logged in as a cashier.",
        );
      } else if (err.response?.data) {
        setError(
          typeof err.response.data === "string"
            ? err.response.data
            : JSON.stringify(err.response.data),
        );
      } else {
        setError(err.message || String(err));
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  const calculateTotal = () => {
    return cart
      .reduce((total, item) => total + item.price * item.quantity, 0)
      .toFixed(2);
  };

  return (
    <div style={{ display: "flex", height: "calc(100vh - 70px)" }}>
      {/* Products Section */}
      <div
        style={{
          flex: 2,
          padding: "20px",
          borderRight: "1px solid #ddd",
          overflowY: "auto",
        }}
      >
        <h2 style={{ color: "#333", marginBottom: "20px" }}>
          Available Products
        </h2>

        {error && (
          <p style={{ color: "#c00", marginBottom: "12px" }}>{error}</p>
        )}

        {loading && <p>Loading products...</p>}

        {products.length === 0 && !loading && (
          <p style={{ color: "#666" }}>No products available.</p>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "15px",
          }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "15px",
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.3s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)")
              }
              onMouseLeave={(e) => (e.currentTarget.style.boxShadow = "none")}
            >
              <h4 style={{ margin: "0 0 10px 0", color: "#333" }}>
                {product.name}
              </h4>
              <p style={{ color: "#666", margin: "5px 0" }}>
                Price: ₵{product.price}
              </p>
              <p style={{ color: "#999", margin: "5px 0", fontSize: "12px" }}>
                Stock: {product.quantity}
              </p>
              <button
                onClick={() => addToCart(product)}
                disabled={getAvailable(product) === 0}
                style={{
                  width: "100%",
                  padding: "8px",
                  background: getAvailable(product) === 0 ? "#ccc" : "#b946d6",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor:
                    getAvailable(product) === 0 ? "not-allowed" : "pointer",
                  marginTop: "10px",
                  fontWeight: "500",
                }}
              >
                {getAvailable(product) === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Cart Section */}
      <div
        style={{
          flex: 1,
          padding: "20px",
          background: "#f9f9f9",
          overflowY: "auto",
        }}
      >
        <h2 style={{ color: "#333", marginBottom: "20px" }}>
          Shopping Cart ({cart.length})
        </h2>

        {cart.length === 0 ? (
          <p style={{ color: "#999" }}>Cart is empty</p>
        ) : (
          <>
            <div style={{ marginBottom: "20px" }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: "white",
                    padding: "12px",
                    marginBottom: "10px",
                    borderRadius: "6px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderLeft: "4px solid #b946d6",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: "0 0 5px 0",
                        fontWeight: "600",
                        color: "#333",
                      }}
                    >
                      {item.name}
                    </p>
                    <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                      ₵{item.price} × {item.quantity} = ₵
                      {(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    style={{
                      padding: "4px 8px",
                      background: "#ff4444",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer",
                      fontSize: "12px",
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div
              style={{
                borderTop: "2px solid #ddd",
                paddingTop: "15px",
                background: "white",
                padding: "15px",
                borderRadius: "6px",
              }}
            >
              <h3 style={{ margin: "0 0 15px 0", color: "#333" }}>
                Total:{" "}
                <span style={{ color: "#b946d6", fontSize: "24px" }}>
                  ₵{calculateTotal()}
                </span>
              </h3>
              <button
                style={{
                  width: "100%",
                  padding: "12px",
                  background: "#4CAF50",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: checkoutLoading ? "not-allowed" : "pointer",
                  fontWeight: "600",
                  fontSize: "16px",
                }}
                onClick={checkout}
                disabled={checkoutLoading}
              >
                {checkoutLoading ? "Processing..." : "Checkout"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CashierDashboard;
