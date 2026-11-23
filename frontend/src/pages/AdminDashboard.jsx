
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AdminDashboard.css";

function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState([
    { title: "Total Patients", value: "—", icon: "♙", color: "blue" },
    { title: "Clinical Notes", value: "—", icon: "▤", color: "purple" },
    { title: "Shift Handovers", value: "—", icon: "⇄", color: "orange" },
    { title: "Total Users", value: "—", icon: "♟", color: "green" },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Admin Dashboard Statistics
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          logout();
          navigate("/login", { replace: true });
          return;
        }

        const response = await fetch(
          "http://localhost:5001/api/dashboard/stats",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            logout();
            navigate("/login", { replace: true });
            return;
          }

          throw new Error(
            data.message || "Failed to fetch dashboard statistics"
          );
        }

        if (data.role !== "admin") {
          throw new Error(
            "This dashboard is only available to Admin accounts."
          );
        }

        setStats([
          {
            title: "Total Patients",
            value: data.stats.totalPatients ?? 0,
            icon: "♙",
            color: "blue",
          },
          {
            title: "Clinical Notes",
            value: data.stats.totalClinicalNotes ?? 0,
            icon: "▤",
            color: "purple",
          },
          {
            title: "Shift Handovers",
            value: data.stats.totalHandovers ?? 0,
            icon: "⇄",
            color: "orange",
          },
          {
            title: "Total Users",
            value: data.stats.totalUsers ?? 0,
            icon: "♟",
            color: "green",
          },
        ]);
      } catch (err) {
        console.error("Admin dashboard error:", err);
        setError(
          err.message || "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [navigate]);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="admin-dashboard">

      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <div className="admin-logo-icon">✚</div>
          <h2>ClinNotes</h2>
        </div>

        <div className="admin-sidebar-label">ADMIN MENU</div>

        <nav className="admin-navigation">
          <Link to="/admin-dashboard" className="admin-nav-item active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/user-management" className="admin-nav-item">
            <span>♟</span> User Management
          </Link>

          <Link to="/patients" className="admin-nav-item">
            <span>♙</span> Patients
          </Link>

          <Link to="/clinical-notes" className="admin-nav-item">
            <span>▤</span> Clinical Notes
          </Link>

          <Link to="/shift-handover" className="admin-nav-item">
            <span>⇄</span> Shift Handover
          </Link>
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-help-box">
            <h4>Need Help?</h4>
            <p>
              Contact your system support team if you need assistance.
            </p>
          </div>

          <button
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">

        {/* Topbar */}
        <header className="admin-topbar">
          <div>
            <h2>Admin Dashboard</h2>
            <p>System administration and management workspace</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {(user?.name || user?.email || "A")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="admin-profile-info">
              <strong>{user?.name || "Admin User"}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="admin-welcome">
          <div>
            <span className="admin-welcome-tag">ADMIN PANEL</span>

            <h1>
              Welcome back, {user?.name || "Admin"}!
            </h1>

            <p>
              Manage users, monitor clinical records, and
              oversee patient information and shift handovers
              from one centralized workspace.
            </p>
          </div>

          <div className="admin-welcome-icon">⚙</div>
        </section>

        {/* Statistics */}
        <section className="admin-stats-grid">
          {stats.map((item) => (
            <div className="admin-stat-card" key={item.title}>
              <div className={`admin-stat-icon ${item.color}`}>
                {item.icon}
              </div>

              <div>
                <p>{item.title}</p>
                <h2>{loading ? "..." : item.value}</h2>
              </div>
            </div>
          ))}
        </section>

        {/* API Error */}
        {error && (
          <p
            role="alert"
            style={{
              color: "#dc2626",
              marginTop: "12px",
              marginBottom: "12px",
            }}
          >
            {error}
          </p>
        )}

        {/* Quick Actions */}
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Manage important system resources</p>
            </div>
          </div>

          <div className="admin-actions-grid">

            <Link to="/user-management" className="admin-action-card">
              <span className="admin-action-icon green">♟</span>

              <div>
                <h3>User Management</h3>
                <p>Manage registered system users and roles</p>
              </div>

              <span className="admin-action-arrow">→</span>
            </Link>

            <Link to="/patients" className="admin-action-card">
              <span className="admin-action-icon blue">♙</span>

              <div>
                <h3>Patient Records</h3>
                <p>Access and manage patient information</p>
              </div>

              <span className="admin-action-arrow">→</span>
            </Link>

            <Link to="/clinical-notes" className="admin-action-card">
              <span className="admin-action-icon purple">▤</span>

              <div>
                <h3>Clinical Notes</h3>
                <p>View and manage clinical documentation</p>
              </div>

              <span className="admin-action-arrow">→</span>
            </Link>

            <Link to="/shift-handover" className="admin-action-card">
              <span className="admin-action-icon orange">⇄</span>

              <div>
                <h3>Shift Handovers</h3>
                <p>Monitor patient handover activities</p>
              </div>

              <span className="admin-action-arrow">→</span>
            </Link>

          </div>
        </section>

        {/* System Overview */}
        <section className="admin-overview-panel">
          <div className="admin-section-heading">
            <div>
              <h2>System Overview</h2>
              <p>Overview of ClinNotes management areas</p>
            </div>
          </div>

          <div className="admin-overview-content">

            <div className="admin-overview-item">
              <div className="admin-overview-icon green">♟</div>

              <div>
                <h3>User Administration</h3>
                <p>
                  Manage user accounts, roles, and account status.
                </p>
              </div>
            </div>

            <div className="admin-overview-item">
              <div className="admin-overview-icon blue">♙</div>

              <div>
                <h3>Patient Management</h3>
                <p>
                  Monitor patient records and recorded health conditions.
                </p>
              </div>
            </div>

            <div className="admin-overview-item">
              <div className="admin-overview-icon purple">▤</div>

              <div>
                <h3>Clinical Documentation</h3>
                <p>
                  Access clinical notes and documentation records.
                </p>
              </div>
            </div>

            <div className="admin-overview-item">
              <div className="admin-overview-icon orange">⇄</div>

              <div>
                <h3>Shift Coordination</h3>
                <p>
                  Monitor shift handovers and pending activities.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="admin-footer">
          ClinNotes · Clinical Notes & Shift Handover System
        </footer>

      </main>
    </div>
  );
}

export default AdminDashboard;
