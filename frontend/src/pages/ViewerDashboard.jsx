
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./ViewerDashboard.css";

function ViewerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState([
    { title: "Total Patients", value: "—", icon: "♙", color: "blue" },
    { title: "Clinical Notes", value: "—", icon: "▤", color: "purple" },
    { title: "Shift Handovers", value: "—", icon: "⇄", color: "orange" },
    { title: "Critical Cases", value: "—", icon: "⚠", color: "red" },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          throw new Error(data.message || "Failed to fetch dashboard statistics");
        }

        if (data.role !== "viewer") {
          throw new Error("This dashboard is only available to Viewer accounts.");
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
            title: "Critical Cases",
            value: data.stats.criticalCases ?? 0,
            icon: "⚠",
            color: "red",
          },
        ]);
      } catch (err) {
        console.error("Viewer dashboard error:", err);
        setError(err.message || "Unable to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [logout, navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="viewer-dashboard">
      {/* Sidebar */}
      <aside className="viewer-sidebar">
        <div className="viewer-logo">
          <div className="viewer-logo-icon">✚</div>
          <h2>ClinNotes</h2>
        </div>

        <div className="viewer-sidebar-label">VIEWER MENU</div>

        <nav className="viewer-navigation">
          <Link to="/viewer-dashboard" className="viewer-nav-item active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/patients" className="viewer-nav-item">
            <span>♙</span> Patients
          </Link>

          <Link to="/clinical-notes" className="viewer-nav-item">
            <span>▤</span> Clinical Notes
          </Link>

          <Link to="/shift-handover" className="viewer-nav-item">
            <span>⇄</span> Shift Handover
          </Link>
        </nav>

        <div className="viewer-sidebar-bottom">
          <div className="viewer-help-box">
            <h4>Need Help?</h4>
            <p>Contact your system support team if you need assistance.</p>
          </div>

          <button className="viewer-logout-button" onClick={handleLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="viewer-main">
        <header className="viewer-topbar">
          <div>
            <h2>Viewer Dashboard</h2>
            <p>Read-only clinical information workspace</p>
          </div>

          <div className="viewer-profile">
            <div className="viewer-avatar">
              {(user?.name || user?.email || "V").charAt(0).toUpperCase()}
            </div>

            <div className="viewer-profile-info">
              <strong>{user?.name || "Viewer"}</strong>
              <span>Viewer</span>
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="viewer-welcome">
          <div>
            <span className="viewer-welcome-tag">VIEWER PANEL</span>
            <h1>Welcome back, {user?.name || "Viewer"}!</h1>
            <p>
              Access available patient information, clinical documentation,
              and shift handover records in one place.
            </p>
          </div>

          <div className="viewer-welcome-icon">▤</div>
        </section>

        {/* Statistics */}
        <section className="viewer-stats-grid">
          {stats.map((item) => (
            <div className="viewer-stat-card" key={item.title}>
              <div className={`viewer-stat-icon ${item.color}`}>
                {item.icon}
              </div>

              <div>
                <p>{item.title}</p>
                <h2>
                  {loading ? "..." : item.value}
                </h2>
              </div>
            </div>
          ))}
        </section>

        {error && (
          <p role="alert" style={{ color: "#dc2626", marginTop: "12px" }}>
            {error}
          </p>
        )}

        {/* Quick Access */}
        <section className="viewer-section">
          <div className="viewer-section-heading">
            <div>
              <h2>Quick Access</h2>
              <p>Browse available clinical information</p>
            </div>
          </div>

          <div className="viewer-actions-grid">
            <Link to="/patients" className="viewer-action-card">
              <span className="viewer-action-icon blue">♙</span>
              <div>
                <h3>Patient Records</h3>
                <p>View available patient information</p>
              </div>
              <span className="viewer-action-arrow">→</span>
            </Link>

            <Link to="/clinical-notes" className="viewer-action-card">
              <span className="viewer-action-icon purple">▤</span>
              <div>
                <h3>Clinical Notes</h3>
                <p>Read available clinical documentation</p>
              </div>
              <span className="viewer-action-arrow">→</span>
            </Link>

            <Link to="/shift-handover" className="viewer-action-card">
              <span className="viewer-action-icon orange">⇄</span>
              <div>
                <h3>Shift Handovers</h3>
                <p>View available handover records</p>
              </div>
              <span className="viewer-action-arrow">→</span>
            </Link>
          </div>
        </section>

        {/* Access Information */}
        <section className="viewer-access-panel">
          <div className="viewer-section-heading">
            <div>
              <h2>Access Information</h2>
              <p>Your account permissions</p>
            </div>
          </div>

          <div className="viewer-access-content">
            <div className="viewer-access-symbol">✓</div>
            <div>
              <h3>Read-only access enabled</h3>
              <p>
                You can view information permitted by your account.
                Creating, editing, and deleting records are not available
                through the Viewer role.
              </p>
            </div>
          </div>
        </section>

        <footer className="viewer-footer">
          ClinNotes · Clinical Notes & Shift Handover System
        </footer>
      </main>
    </div>
  );
}

export default ViewerDashboard;
