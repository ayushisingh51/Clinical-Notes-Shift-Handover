
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./DashboardTopbar.css";

export default function DashboardTopbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const userName = localStorage.getItem("name") || "User";
  const role = localStorage.getItem("role") || "viewer";

  const pageTitles = {
    "/admin-dashboard": "Admin Dashboard",
    "/doctor-dashboard": "Doctor Dashboard",
    "/staff-dashboard": "Staff Dashboard",
    "/viewer-dashboard": "Viewer Dashboard",
    "/patients": "Patients",
    "/clinical-notes": "Clinical Notes",
    "/shift-handover": "Shift Handover",
    "/user-management": "User Management",
  };

  const pageTitle = pageTitles[location.pathname] || "ClinNotes";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("name");
    localStorage.removeItem("email");

    navigate("/login", { replace: true });
  };

  return (
    <header className="dashboard-topbar">
      <div className="topbar-heading">
        <h1>{pageTitle}</h1>
        <p>Welcome back, {userName}</p>
      </div>

      <div className="topbar-actions">
        <div className="topbar-user">
          <div className="topbar-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="topbar-user-details">
            <strong>{userName}</strong>
            <span>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
          </div>
        </div>

        <button
          type="button"
          className="topbar-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  );
}
