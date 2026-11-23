
import React from "react";
import { Outlet } from "react-router-dom";
import DashboardSidebar from "../components/DashboardSidebar";
import DashboardTopbar from "../components/DashboardTopbar";
import "./AppLayout.css";

export default function AppLayout() {
  return (
    <div className="app-layout">
      <DashboardSidebar />

      <div className="app-main-content">
        <DashboardTopbar />

        <main className="app-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
