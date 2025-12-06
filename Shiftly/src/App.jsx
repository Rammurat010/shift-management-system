import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import { isAuthenticated, logout } from "./utils/auth";
import "./App.css";

function App() {
  const [isAuth, setIsAuth] = useState(isAuthenticated());

  // Handle authentication state changes
  const handleAuthChange = useCallback(() => {
    setIsAuth(isAuthenticated());
  }, []);

  // Handle logout functionality
  const handleLogout = useCallback(() => {
    logout();
    setIsAuth(false);
    window.location.href = "/login";
  }, []);

  // Listen for storage changes (like token changes in other tabs)
  useEffect(() => {
    window.addEventListener("storage", handleAuthChange);
    return () => {
      window.removeEventListener("storage", handleAuthChange);
    };
  }, [handleAuthChange]);

  // Protected route wrapper component
  const ProtectedRoute = ({ children }) => {
    return isAuth ? children : <Navigate to="/login" />;
  };

  // Public route wrapper component (redirects if already authenticated)
  const PublicRoute = ({ children }) => {
    return isAuth ? <Navigate to="/dashboard" /> : children;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        {/* Public Routes */}
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login onLogin={() => setIsAuth(true)} />
            </PublicRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />

        {/* Default Route */}
        <Route
          path="/"
          element={<Navigate to={isAuth ? "/dashboard" : "/login"} replace />}
        />

        {/* 404 Route - Optional */}
        <Route
          path="*"
          element={<Navigate to={isAuth ? "/dashboard" : "/login"} replace />}
        />
      </Routes>
    </div>
  );
}

export default App;
