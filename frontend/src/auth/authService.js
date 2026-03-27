import API from "../services/api";

export const login = async (email, password) => {
  try {
    const res = await API.post("/auth/login", { email, password });
    const { token, role } = res.data;
    const user = res.data.username || res.data.email || "";

    localStorage.setItem("token", token);
    localStorage.setItem("user", user);
    localStorage.setItem("role", role);

    return { token, role, username: user };
  } catch (error) {
    throw error.response?.data?.message || "Login failed";
  }
};

export const requestCashierApproval = async (email) => {
  try {
    const res = await API.post("/auth/cashier-request", { email });
    return res.data;
  } catch (error) {
    throw error.response?.data?.message || "Request failed";
  }
};

export const verifyCashierCode = async (email, code) => {
  try {
    const res = await API.post("/auth/verify-code", { email, code });
    const { token, role } = res.data;
    const user = res.data.username || res.data.email || "";

    localStorage.setItem("token", token);
    localStorage.setItem("user", user);
    localStorage.setItem("role", role);

    return { token, role, username: user };
  } catch (error) {
    throw error.response?.data?.message || "Verification failed";
  }
};
export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("role");
};

export const getUser = () => {
  return localStorage.getItem("user");
};

export const getRole = () => {
  return localStorage.getItem("role");
};

export const isAuthenticated = () => {
  return localStorage.getItem("token") !== null;
};
