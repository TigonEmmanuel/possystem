import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  login,
  requestCashierApproval,
  verifyCashierCode,
} from "../auth/authService";
import "../styles/Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [pendingMessage, setPendingMessage] = useState("");
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [code, setCode] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const emailRef = useRef(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    // If user selected Cashier, request approval instead of direct login
    if (selectedRole === "CASHIER") {
      setError("");
      setLoading(true);
      try {
        await requestCashierApproval(email);
        setPendingMessage(
          "Approval requested. Admins have been emailed. Enter code when received.",
        );
      } catch (err) {
        setError(err || "Failed to request approval.");
      } finally {
        setLoading(false);
      }
      return;
    }

    await performLogin(email, password);
  };

  const performLogin = async (user, pass) => {
    setError("");
    setLoading(true);
    try {
      const { role } = await login(user, pass);

      if (role === "ADMIN") {
        navigate("/admin");
      } else if (role === "CASHIER") {
        navigate("/cashier");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-content">
        <div className="login-box">
          <h1 className="login-title">KINGWISE COLD STORE</h1>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <input
                type="email"
                className="form-input"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                ref={emailRef}
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            {error && <p className="error-message">{error}</p>}

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "LOGGING IN..." : "LOGIN"}
            </button>
          </form>

          <div className="demo-credentials">
            <p className="demo-text">
              <button
                type="button"
                className={`naming1 ${selectedRole === "ADMIN" ? "active" : ""}`}
                onClick={() => {
                  setSelectedRole("ADMIN");
                  setPendingMessage("");
                  setShowCodeModal(false);
                  setError("");
                  // focus email input so user can type
                  setTimeout(() => emailRef.current?.focus(), 0);
                }}
              >
                Admin
              </button>
            </p>

            <p className="demo-text">
              <button
                type="button"
                className={`naming ${selectedRole === "CASHIER" ? "active" : ""}`}
                onClick={() => {
                  setSelectedRole("CASHIER");
                  setPendingMessage("");
                  setShowCodeModal(false);
                  setError("");
                  setTimeout(() => emailRef.current?.focus(), 0);
                }}
              >
                Cashier
              </button>
            </p>

            {pendingMessage && (
              <div className="pending-block">
                <p>{pendingMessage}</p>
                <button type="button" onClick={() => setShowCodeModal(true)}>
                  I have code
                </button>
              </div>
            )}
          </div>

          <div className="role-hint">
            {selectedRole === "ADMIN" && (
              <p>Logging in as Admin — enter your email and password.</p>
            )}
            {selectedRole === "CASHIER" && (
              <p>
                Requesting cashier access — enter your email and password then
                click Login to request approval.
              </p>
            )}
          </div>
          {showCodeModal && (
            <div className="code-modal-overlay">
              <div className="code-modal">
                <h3>Enter Approval Code</h3>
                <input
                  type="text"
                  placeholder="Enter code sent to your email"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
                <div className="modal-actions">
                  <button
                    onClick={async () => {
                      try {
                        setError("");
                        setLoading(true);
                        await verifyCashierCode(email, code);
                        // on success verifyCashierCode stores token+role
                        navigate("/cashier");
                      } catch (err) {
                        setError(err || "Invalid code");
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    Verify
                  </button>
                  <button onClick={() => setShowCodeModal(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
