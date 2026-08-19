import React, { createContext, useEffect, useState } from "react";
import axios from "axios";

export const LogInContext = createContext();

const API_URL = "https://travelkaro-backend.onrender.com";

export const LogInContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // =====================================================
  // RESTORE LOGIN FROM LOCAL STORAGE
  // =====================================================

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Error restoring user:", error);

        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
  }, []);

  // =====================================================
  // SIGN UP
  // =====================================================

  const signUp = async (name, email, password) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/signup`, {
        name,
        email,
        password,
      });

      if (response.data.success) {
        const { user, token } = response.data;

        localStorage.setItem("user", JSON.stringify(user));

        localStorage.setItem("token", token);

        setUser(user);
        setIsAuthenticated(true);

        return {
          success: true,
          message: response.data.message,
        };
      }

      return {
        success: false,
        message: response.data.message || "Sign up failed",
      };
    } catch (error) {
      console.error("Signup error:", error.response?.data || error.message);

      return {
        success: false,
        message: error.response?.data?.message || "Unable to create account",
      };
    }
  };

  // =====================================================
  // LOGIN
  // =====================================================

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        email,
        password,
      });

      if (response.data.success) {
        const { user, token } = response.data;

        localStorage.setItem("user", JSON.stringify(user));

        localStorage.setItem("token", token);

        setUser(user);
        setIsAuthenticated(true);

        return {
          success: true,
          message: response.data.message,
        };
      }

      return {
        success: false,
        message: response.data.message || "Login failed",
      };
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);

      return {
        success: false,
        message: error.response?.data?.message || "Invalid email or password",
      };
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <LogInContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        signUp,
        logout,
      }}
    >
      {children}
    </LogInContext.Provider>
  );
};
