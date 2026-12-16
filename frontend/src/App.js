import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import PropertyList from "./pages/PropertyList";
import PropertyDetail from "./pages/PropertyDetail";
import AddProperty from "./pages/AddProperty";
import OwnerDashboard from "./pages/OwnerDashboard";
import MyBookings from "./pages/MyBookings";
import AdminDashboard from "./pages/AdminDashboard";
import Leases from "./pages/Leases";
import LocationBot from "./LocationBot";
import { useAuth } from "./context/AuthContext";

function RequireAuth({ children, role }) {
  const { firebaseUser, profile, loading } = useAuth();

  if (loading) {
    return <div className="container py-5">Loading...</div>;
  }

  if (!firebaseUser) {
    return <Navigate to="/login" replace />;
  }

  if (role && profile?.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route path="/properties" element={<PropertyList />} />

        <Route
          path="/properties/:id"
          element={<PropertyDetail />}
        />

        <Route
          path="/owner"
          element={
            <RequireAuth>
              <OwnerDashboard />
            </RequireAuth>
          }
        />

        <Route
          path="/owner/new"
          element={
            <RequireAuth>
              <AddProperty />
            </RequireAuth>
          }
        />

        <Route
          path="/my-bookings"
          element={
            <RequireAuth>
              <MyBookings />
            </RequireAuth>
          }
        />

        <Route
          path="/leases"
          element={
            <RequireAuth>
              <Leases />
            </RequireAuth>
          }
        />

        <Route
          path="/admin"
          element={
            <RequireAuth role="admin">
              <AdminDashboard />
            </RequireAuth>
          }
        />
      </Routes>

      {/* AI Location Assistant */}
      <LocationBot />
    </BrowserRouter>
  );
}
