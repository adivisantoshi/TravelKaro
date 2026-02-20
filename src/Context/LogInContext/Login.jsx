import React, { createContext, useEffect, useState } from "react";

export const LogInContext = createContext();

export const LogInContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Simulated login method (with localStorage)
  const login = (mockUser) => {
    localStorage.setItem("user", JSON.stringify(mockUser));
    setUser(mockUser);
    setIsAuthenticated(true);
  };

  // Simulated logout method
  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setIsAuthenticated(false);
  };

  // Check for existing user in localStorage (persists login state)
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <LogInContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </LogInContext.Provider>
  );
};
