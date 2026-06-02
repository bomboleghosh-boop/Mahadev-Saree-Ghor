import { useState } from "react";

export function useAuth() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("adminToken"));

  const login = (newToken: string) => {
    localStorage.setItem("adminToken", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    setToken(null);
  };

  return { token, login, logout, isAuthenticated: !!token };
}
