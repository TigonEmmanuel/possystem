import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import AdminApprovals from "./pages/AdminApprovals";
import AdminUsers from "./pages/AdminUsers";
import AdminReports from "./pages/AdminReports";
import AdminPrices from "./pages/AdminPrices";
import AdminInventory from "./pages/AdminInventory";
import CashierDashboard from "./pages/CashierDashboard";
import Navbar from "./components/Navbar";

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} /> {/* ✅ Login first */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/approvals" element={<AdminApprovals />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/prices" element={<AdminPrices />} />
        <Route path="/admin/inventory" element={<AdminInventory />} />
        <Route path="/cashier" element={<CashierDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
