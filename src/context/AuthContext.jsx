// src/context/AuthContext.jsx
import { createContext, useCallback, useContext, useState } from "react";
import { authAPI } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wms_user") || "null");
    } catch {
      return null;
    }
  });

  const login = useCallback(async (username, password) => {
    const { data } = await authAPI.login({ username, password });
    localStorage.setItem("wms_token", data.token);
    localStorage.setItem("wms_user", JSON.stringify(data));
    setUser(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("wms_token");
    localStorage.removeItem("wms_user");
    setUser(null);
  }, []);

  const isAdmin =
    user?.role === "SuperAdmin" || user?.role === "WarehouseManager";
  const isWorker = user?.role === "Worker";
  const isTenant = user?.role === "TenantUser";

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAdmin, isWorker, isTenant }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
