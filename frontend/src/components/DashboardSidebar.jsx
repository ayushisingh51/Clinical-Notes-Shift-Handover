
import React from "react";
import { NavLink } from "react-router-dom";
import "./DashboardSidebar.css";

export default function DashboardSidebar() {
  const role = (localStorage.getItem("role") || "viewer").toLowerCase();

  const dashboardRoutes = {
    admin: "/admin-dashboard",
    doctor: "/doctor-dashboard",
    staff: "/staff-dashboard",
    viewer: "/viewer-dashboard",
  };

  const dashboardLabels = {
    admin: "Admin Dashboard",
    doctor: "Doctor Dashboard",
    staff: "Staff Dashboard",
    viewer: "Viewer Dashboard",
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
        <span>{role.charAt(0).toUpperCase() + role.slice(1)} Account</span>
      </div>
    </aside>
  );
}
