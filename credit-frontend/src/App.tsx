import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import { useAuth } from "./contexts/AuthContext";

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/user/*"
        element={
          user ? (user.role === "admin" ? <Navigate to="/admin" /> : <UserDashboard />) : <Navigate to="/login" />
        }
      />
      <Route
        path="/admin/*"
        element={
          user ? (user.role === "admin" ? <AdminDashboard /> : <Navigate to="/user" />) : <Navigate to="/login" />
        }
      />
      <Route path="/" element={<Navigate to={user ? (user.role === "admin" ? "/admin" : "/user") : "/login"} />} />
    </Routes>
  );
}

