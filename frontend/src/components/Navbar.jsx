import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";
import { logout, getUser, getRole } from "../auth/authService";

function Navbar() {
  const navigate = useNavigate();
  const [role, setRole] = useState(getRole());
  const user = getUser();

  useEffect(() => {
    // keep client-side role in sync with server-side authenticated user
    const fetchMe = async () => {
      try {
        const res = await API.get("/auth/me");
        if (res?.data?.role) {
          setRole(res.data.role);
          localStorage.setItem("role", res.data.role);
        }
      } catch (e) {
        // ignore — user may be unauthenticated
      }
    };
    fetchMe();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav
      style={{
        // position: "fixed",
        // top: 0,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "15px 20px",
        background: "#222",
        color: "white",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <div
        style={{
          fontSize: "18px",
          color: "blue",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "20px",
          fontWeight: "bold",
        }}
      >
        KINGWISE COLD STORE ABLEKUMA ABEASE
      </div>

      {user && (
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <span style={{ fontSize: "14px" }}>
            👤 {user}{" "}
            <span style={{ color: "#b946d6", fontWeight: "600" }}>
              ({role})
            </span>
          </span>
          {role === "ADMIN" && (
            <>
              <button
                onClick={() => navigate("/admin/approvals")}
                style={{
                  padding: "8px 10px",
                  background: "#2b8aeb",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Approvals
              </button>
              <button
                onClick={() => navigate("/admin/users")}
                style={{
                  padding: "8px 10px",
                  background: "#4CAF50",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Users
              </button>
              <button
                onClick={() => navigate("/admin/reports")}
                style={{
                  padding: "8px 10px",
                  background: "#f39c12",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Reports
              </button>
              <button
                onClick={() => navigate("/admin/prices")}
                style={{
                  padding: "8px 10px",
                  background: "#6c5ce7",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Prices
              </button>
              <button
                onClick={() => navigate("/admin/inventory")}
                style={{
                  padding: "8px 10px",
                  background: "#00b894",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Inventory
              </button>
            </>
          )}
          <button
            onClick={handleLogout}
            style={{
              padding: "8px 15px",
              background: "#b946d6",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
