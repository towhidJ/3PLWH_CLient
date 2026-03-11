// src/App.jsx
import { Toaster } from "react-hot-toast";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import Shell from "./components/layout/Shell";
import { AuthProvider, useAuth } from "./context/AuthContext";

import ApiLab from "./pages/ApiLab";
import { Billing } from "./pages/Billing";
import Dashboard from "./pages/Dashboard";
import { Inbound } from "./pages/Inbound";
import { Inventory } from "./pages/Inventory";
import { Items, Locations } from "./pages/LocationsItems";
import Login from "./pages/Login";
import { Outbound } from "./pages/Outbound";
import { Tenants } from "./pages/Tenants";

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#0a0f1e",
              border: "1px solid #1e2d4a",
              color: "#e2e8f0",
              fontSize: 13,
            },
            success: {
              iconTheme: { primary: "#34d399", secondary: "#0a0f1e" },
            },
            error: { iconTheme: { primary: "#f87171", secondary: "#0a0f1e" } },
          }}
        />
        <Routes>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Shell />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="tenants" element={<Tenants />} />
            <Route path="locations" element={<Locations />} />
            <Route path="items" element={<Items />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="inbound" element={<Inbound />} />
            <Route path="outbound" element={<Outbound />} />
            <Route path="billing" element={<Billing />} />
            <Route path="api-lab" element={<ApiLab />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
