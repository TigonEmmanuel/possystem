import React, { useEffect, useState } from "react";
import API from "../services/api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data);
    } catch (err) {
      setError(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Delete user?")) return;
    await API.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const handleRoleChange = async (id, role) => {
    await API.put(`/admin/users/${id}`, { role });
    fetchUsers();
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>User Management</h2>
      {loading && <p>Loading...</p>}
      {error && <pre style={{ color: "red" }}>{JSON.stringify(error)}</pre>}
      <table style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Username</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.username}</td>
              <td>
                <select
                  value={u.role || ""}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                >
                  <option value="">NONE</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="CASHIER">CASHIER</option>
                </select>
              </td>
              <td>
                <button onClick={() => handleDelete(u.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
