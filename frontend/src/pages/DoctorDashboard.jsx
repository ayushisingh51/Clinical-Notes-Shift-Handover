
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./DoctorDashboard.css";

function DoctorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState([
    { title: "Total Patients", value: "—", icon: "♙", color: "blue" },
    { title: "Critical Patients", value: "—", icon: "⚠", color: "red" },
    { title: "Clinical Notes", value: "—", icon: "▤", color: "purple" },
    { title: "Pending Handovers", value: "—", icon: "⇄", color: "orange" },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch Doctor Dashboard Statistics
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

        if (data.role !== "doctor") {
          throw new Error(
            "This dashboard is only available to Doctor accounts."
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
            title: "Critical Patients",
            value: data.stats.criticalPatients ?? 0,
            icon: "⚠",
            color: "red",
          },
          {
            title: "Clinical Notes",
            value: data.stats.totalClinicalNotes ?? 0,
            icon: "▤",
            color: "purple",
          },
          {
            title: "Pending Handovers",
            value: data.stats.pendingHandovers ?? 0,
            icon: "⇄",
            color: "orange",
          },
        ]);
      } catch (err) {
        console.error("Doctor dashboard error:", err);
        setError(
          err.message || "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, [navigate, logout]);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="doctor-dashboard">

      {/* Sidebar */}
      <aside className="doctor-sidebar">
        <div className="doctor-logo">
          <div className="doctor-logo-icon">✚</div>
          <h2>ClinNotes</h2>
        </div>

        <div className="doctor-sidebar-label">DOCTOR MENU</div>

        <nav className="doctor-navigation">
          <Link to="/doctor-dashboard" className="doctor-nav-item active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/patients" className="doctor-nav-item">
            <span>♙</span> Patients
          </Link>

          <Link to="/clinical-notes" className="doctor-nav-item">
            <span>▤</span> Clinical Notes
          </Link>

          <Link to="/shift-handover" className="doctor-nav-item">
            <span>⇄</span> Shift Handover
          </Link>
        </nav>

        <div className="doctor-sidebar-bottom">
          <div className="doctor-help-box">
            <h4>Need Help?</h4>
            <p>
              Contact your system administrator if you need assistance.
            </p>
          </div>

          <button
            className="doctor-logout-button"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="doctor-main">

        {/* Topbar */}
        <header className="doctor-topbar">
          <div>
            <h2>Doctor Dashboard</h2>
            <p>Clinical care and patient monitoring workspace</p>
          </div>

          <div className="doctor-profile">
            <div className="doctor-avatar">
              {(user?.name || user?.email || "D")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="doctor-profile-info">
              <strong>{user?.name || "Doctor"}</strong>
              <span>Doctor</span>
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="doctor-welcome">
          <div>
            <span className="doctor-welcome-tag">DOCTOR PANEL</span>

            <h1>
              Welcome back, {user?.name || "Doctor"}!
            </h1>

            <p>
              Monitor patient conditions, review clinical notes,
              and stay informed about pending shift handovers.
            </p>
          </div>

          <div className="doctor-welcome-icon">✚</div>
        </section>

        {/* Statistics */}
        <section className="doctor-stats-grid">
          {stats.map((item) => (
            <div className="doctor-stat-card" key={item.title}>
              <div className={`doctor-stat-icon ${item.color}`}>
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

        {/* Quick Access */}
        <section className="doctor-section">
          <div className="doctor-section-heading">
            <div>
              <h2>Quick Access</h2>
              <p>Access important clinical information</p>
            </div>
          </div>

          <div className="doctor-actions-grid">

            <Link to="/patients" className="doctor-action-card">
              <span className="doctor-action-icon blue">♙</span>

              <div>
                <h3>Patient Records</h3>
                <p>Review patient information and health status</p>
              </div>

              <span className="doctor-action-arrow">→</span>
            </Link>

            <Link to="/clinical-notes" className="doctor-action-card">
              <span className="doctor-action-icon purple">▤</span>

              <div>
                <h3>Clinical Notes</h3>
                <p>Review available clinical documentation</p>
              </div>

              <span className="doctor-action-arrow">→</span>
            </Link>

            <Link to="/shift-handover" className="doctor-action-card">
              <span className="doctor-action-icon orange">⇄</span>

              <div>
                <h3>Shift Handovers</h3>
                <p>Review pending patient handovers</p>
              </div>

              <span className="doctor-action-arrow">→</span>
            </Link>

          </div>
        </section>

        {/* Clinical Overview */}
        <section className="doctor-overview-panel">
          <div className="doctor-section-heading">
            <div>
              <h2>Clinical Overview</h2>
              <p>Summary of current clinical records</p>
            </div>
          </div>

          <div className="doctor-overview-content">

            <div className="doctor-overview-item">
              <div className="doctor-overview-icon blue">♙</div>

              <div>
                <h3>Patient Monitoring</h3>
                <p>
                  Access patient records and review their
                  recorded health conditions.
                </p>
              </div>
            </div>

            <div className="doctor-overview-item">
              <div className="doctor-overview-icon purple">▤</div>

              <div>
                <h3>Clinical Documentation</h3>
                <p>
                  Review clinical notes and patient documentation.
                </p>
              </div>
            </div>

            <div className="doctor-overview-item">
              <div className="doctor-overview-icon orange">⇄</div>

              <div>
                <h3>Shift Coordination</h3>
                <p>
                  Stay updated about pending handover records.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="doctor-footer">
          ClinNotes · Clinical Notes & Shift Handover System
        </footer>

      </main>
    </div>
  );
}

export default DoctorDashboard;
