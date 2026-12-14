import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { firebaseUser, profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
      <Link className="navbar-brand fw-bold" to="/">
        RentEasy
      </Link>

      <div className="navbar-nav ms-auto d-flex flex-row align-items-center gap-3">

        <Link className="nav-link" to="/properties">
          Browse
        </Link>

        {!firebaseUser && (
  <>
    <Link className="nav-link" to="/login">
      Tenant
    </Link>

    <Link className="nav-link" to="/login">
      Admin
    </Link>

    <Link className="nav-link" to="/login">
      Owner
    </Link>
  </>
)}

{firebaseUser && profile?.role === "tenant" && (
  <>
    <Link className="nav-link" to="/my-bookings">
      My Bookings
    </Link>

    <Link className="nav-link" to="/leases">
      My Leases
    </Link>
  </>
)}

        {firebaseUser && profile?.role === "owner" && (
          <Link className="nav-link" to="/owner">
            Dashboard
          </Link>
        )}

        {/* Logged in - Admin */}
        {firebaseUser && profile?.role === "admin" && (
          <Link className="nav-link" to="/admin">
            Dashboard
          </Link>
        )}

        {/* Logout */}
        {firebaseUser && (
          <button
            className="btn btn-sm btn-outline-light"
            onClick={handleLogout}
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}