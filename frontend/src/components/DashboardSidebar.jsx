
import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./DashboardSidebar.css";

export default function DashboardSidebar() {
  const { user } = useAuth();

  const role = (user?.role || "viewer").toLowerCase();

  const dashboardRoutes = {
    admin: "/admin-dashboard",
    doctor: "/doctor-dashboard",
    staff: "/staff-dashboard",
    viewer: "/viewer-dashboard",
  };

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <h2>ClinNotes</h2>
        <p>Clinical Management</p>
      </div>

      <nav className="sidebar-navigation">
        <p className="sidebar-section-title">WORKSPACE</p>

        <NavLink
          to={dashboardRoutes[role] || "/viewer-dashboard"}
          className="sidebar-link"
        >
          Dashboard
        </NavLink>

        <NavLink to="/patients" className="sidebar-link">
          Patients
        </NavLink>

        <NavLink to="/clinical-notes" className="sidebar-link">
          Clinical Notes
        </NavLink>

        <NavLink to="/shift-handover" className="sidebar-link">
          Shift Handover
        </NavLink>

        {role === "admin" && (
          <>
            <p className="sidebar-section-title">ADMINISTRATION</p>
            <NavLink to="/user-management" className="sidebar-link">
              User Management
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <span>
          {role.charAt(0).toUpperCase() + role.slice(1)} Account
        </span>
      </div>
    </aside>
  );
}
