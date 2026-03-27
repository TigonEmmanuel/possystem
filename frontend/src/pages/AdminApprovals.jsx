import React, { useEffect, useState } from "react";
import API from "../services/api";

function AdminApprovals() {
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchApprovals = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/approvals");
      setApprovals(res.data);
    } catch (err) {
      setError(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleApprove = async (id) => {
    try {
      await API.get(`/auth/approve/${id}`);
      fetchApprovals();
    } catch (err) {
      setError(err.response?.data || err.message);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Approval Requests</h2>
      {loading && <p>Loading...</p>}
      {error && <pre style={{ color: "red" }}>{JSON.stringify(error)}</pre>}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 8 }}>ID</th>
            <th style={{ textAlign: "left", padding: 8 }}>Email</th>
            <th style={{ textAlign: "left", padding: 8 }}>Code</th>
            <th style={{ textAlign: "left", padding: 8 }}>Approved</th>
            <th style={{ textAlign: "left", padding: 8 }}>Expires At</th>
            <th style={{ textAlign: "left", padding: 8 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {approvals.map((a) => (
            <tr key={a.id}>
              <td style={{ padding: 8 }}>{a.id}</td>
              <td style={{ padding: 8 }}>{a.email}</td>
              <td style={{ padding: 8 }}>{a.code || "-"}</td>
              <td style={{ padding: 8 }}>{a.approved ? "Yes" : "No"}</td>
              <td style={{ padding: 8 }}>{a.expiresAt || "-"}</td>
              <td style={{ padding: 8 }}>
                {!a.approved && (
                  <button onClick={() => handleApprove(a.id)}>Approve</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminApprovals;
