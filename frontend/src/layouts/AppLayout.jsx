import React from "react";
import { Outlet } from "react-router-dom";
// import Sidebar from "../components/Sidebar";
import DashboardSidebar from "../components/DashboardSidebar";
import "./AppLayout.css";

export default function AppLayout() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="app-main-content">
        <Outlet />
      </main>
    </div>
  );
}