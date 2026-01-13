import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import LandingAuth from "./pages/LandingAuth.jsx";
import LogbookApp from "./pages/LogbookApp.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./contexts/AuthContext.jsx";

export default function App() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="page">
        <div className="container" style={{ paddingTop: 80 }}>
          <div style={{ fontWeight: 700, fontSize: 18 }}>Loading…</div>
          <div style={{ color: "rgba(17,18,20,0.6)", marginTop: 8 }}>Preparing your workspace</div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/app" replace /> : <LandingAuth />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <LogbookApp />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to={user ? "/app" : "/"} replace />} />
    </Routes>
  );
}
