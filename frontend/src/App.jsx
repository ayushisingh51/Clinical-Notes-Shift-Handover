import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./layouts/AppLayout";

import AdminDashboard from "./pages/AdminDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import StaffDashboard from "./pages/StaffDashboard";
import ViewerDashboard from "./pages/ViewerDashboard";

import Patients from "./pages/Patients";
import ClinicalNotes from "./pages/ClinicalNotes";
import ShiftHandover from "./pages/ShiftHandover";
import UserManagement from "./pages/UserManagement";

import Register from "./pages/Register";
import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Unauthorized from "./pages/Unauthorized";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Application Pages */}
        <Route element={<AppLayout />}>
          <Route
            path="/patients"
            element={
              <ProtectedRoute
                allowedRoles={["admin", "doctor", "staff", "viewer"]}
              >
                <Patients />
              </ProtectedRoute>
            }
          />

          <Route
            path="/clinical-notes"
            element={
              <ProtectedRoute
                allowedRoles={["admin", "doctor", "staff", "viewer"]}
              >
                <ClinicalNotes />
              </ProtectedRoute>
            }
          />

          <Route
            path="/shift-handover"
            element={
              <ProtectedRoute
                allowedRoles={["admin", "doctor", "staff", "viewer"]}
              >
                <ShiftHandover />
              </ProtectedRoute>
            }
          />

          <Route
            path="/user-management"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          {/* Role-specific Dashboards */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/doctor-dashboard"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff-dashboard"
            element={
              <ProtectedRoute allowedRoles={["staff"]}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/viewer-dashboard"
            element={
              <ProtectedRoute allowedRoles={["viewer"]}>
                <ViewerDashboard />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;