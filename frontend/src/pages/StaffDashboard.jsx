
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./StaffDashboard.css";

function StaffDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState([
    { title: "Total Patients", value: "—", icon: "♙", color: "blue" },
    { title: "Pending Tasks", value: "—", icon: "▤", color: "purple" },
    { title: "Shift Handovers", value: "—", icon: "⇄", color: "orange" },
    { title: "Urgent Cases", value: "—", icon: "⚠", color: "red" },
  ]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard statistics
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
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

        if (data.role !== "staff") {
          throw new Error("This dashboard is only available to Staff accounts.");
        }

        setStats([
          {
            title: "Total Patients",
            value: data.stats.totalPatients ?? 0,
            icon: "♙",
            color: "blue",
          },
          {
            title: "Pending Tasks",
            value: data.stats.pendingTasks ?? 0,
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
            title: "Urgent Cases",
            value: data.stats.urgentCases ?? 0,
            icon: "⚠",
            color: "red",
          },
        ]);
      } catch (err) {
        console.error("Staff dashboard error:", err);
        setError(err.message || "Unable to load dashboard statistics.");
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
    <div className="staff-dashboard">

      {/* Sidebar */}
      <aside className="staff-sidebar">
        <div className="staff-logo">
          <div className="staff-logo-icon">✚</div>
          <h2>ClinNotes</h2>
        </div>

        <div className="staff-sidebar-label">STAFF MENU</div>

        <nav className="staff-navigation">
          <Link to="/staff-dashboard" className="staff-nav-item active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/patients" className="staff-nav-item">
            <span>♙</span> Patients
          </Link>

          <Link to="/clinical-notes" className="staff-nav-item">
            <span>▤</span> Clinical Notes
          </Link>

          <Link to="/shift-handover" className="staff-nav-item">
            <span>⇄</span> Shift Handover
          </Link>
        </nav>

        <div className="staff-sidebar-bottom">
          <div className="staff-help-box">
            <h4>Need Help?</h4>
            <p>
              Contact your system administrator if you need assistance.
            </p>
          </div>

          <button
            className="staff-logout-button"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="staff-main">

        {/* Topbar */}
        <header className="staff-topbar">
          <div>
            <h2>Staff Dashboard</h2>
            <p>Patient care and shift operations workspace</p>
          </div>

          <div className="staff-profile">
            <div className="staff-avatar">
              {(user?.name || user?.email || "S")
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="staff-profile-info">
              <strong>{user?.name || "Staff User"}</strong>
              <span>Staff</span>
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="staff-welcome">
          <div>
            <span className="staff-welcome-tag">STAFF PANEL</span>

            <h1>
              Welcome back, {user?.name || "Staff User"}!
            </h1>

            <p>
              Manage patient information, monitor pending tasks,
              and stay updated with shift handover activities.
            </p>
          </div>

          <div className="staff-welcome-icon">▤</div>
        </section>

        {/* Statistics */}
        <section className="staff-stats-grid">
          {stats.map((item) => (
            <div className="staff-stat-card" key={item.title}>
              <div className={`staff-stat-icon ${item.color}`}>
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
        <section className="staff-section">
          <div className="staff-section-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Access important clinical operations</p>
            </div>
          </div>

          <div className="staff-actions-grid">

            <Link to="/patients" className="staff-action-card">
              <span className="staff-action-icon blue">♙</span>

              <div>
                <h3>Patient Records</h3>
                <p>View patient information and health status</p>
              </div>

              <span className="staff-action-arrow">→</span>
            </Link>

            <Link to="/clinical-notes" className="staff-action-card">
              <span className="staff-action-icon purple">▤</span>

              <div>
                <h3>Clinical Notes</h3>
                <p>Access clinical documentation</p>
              </div>

              <span className="staff-action-arrow">→</span>
            </Link>

            <Link to="/shift-handover" className="staff-action-card">
              <span className="staff-action-icon orange">⇄</span>

              <div>
                <h3>Shift Handovers</h3>
                <p>View and track handover activities</p>
              </div>

              <span className="staff-action-arrow">→</span>
            </Link>

          </div>
        </section>

        {/* Daily Operations */}
        <section className="staff-operations-panel">
          <div className="staff-section-heading">
            <div>
              <h2>Daily Operations</h2>
              <p>Overview of your clinical responsibilities</p>
            </div>
          </div>

          <div className="staff-operations-content">

            <div className="staff-operation-item">
              <div className="staff-operation-icon blue">♙</div>

              <div>
                <h3>Patient Monitoring</h3>
                <p>
                  Access patient records and monitor their
                  recorded health status.
                </p>
              </div>
            </div>

            <div className="staff-operation-item">
              <div className="staff-operation-icon purple">▤</div>

              <div>
                <h3>Pending Tasks</h3>
                <p>
                  Review unfinished tasks associated with
                  shift handover records.
                </p>
              </div>
            </div>

            <div className="staff-operation-item">
              <div className="staff-operation-icon orange">⇄</div>

              <div>
                <h3>Shift Coordination</h3>
                <p>
                  Stay informed about patient handover
                  information and shift activities.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Footer */}
        <footer className="staff-footer">
          ClinNotes · Clinical Notes & Shift Handover System
        </footer>

      </main>
    </div>
  );
}

export default StaffDashboard;
