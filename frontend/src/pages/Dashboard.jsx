
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const role = user?.role || "viewer";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const dashboardInfo = {
    admin: {
      title: "Admin Dashboard",
      description: "Manage users, patients and clinical operations.",
      welcome: "Monitor your hospital's clinical operations.",
      stats: [
        { label: "Total Patients", value: "24", detail: "Registered patients", icon: "♙", color: "blue" },
        { label: "Clinical Notes", value: "18", detail: "Total records", icon: "✓", color: "green" },
        { label: "Shift Handovers", value: "5", detail: "Total handovers", icon: "⇄", color: "orange" },
        { label: "Total Users", value: "12", detail: "Registered accounts", icon: "♟", color: "purple" }
      ]
    },

    doctor: {
      title: "Doctor Dashboard",
      description: "Monitor patients, clinical notes and care activities.",
      welcome: "Stay updated with your patients' care.",
      stats: [
        { label: "Total Patients", value: "24", detail: "Available records", icon: "♙", color: "blue" },
        { label: "Critical Patients", value: "3", detail: "Require close attention", icon: "!", color: "red" },
        { label: "Clinical Notes", value: "18", detail: "Available records", icon: "▤", color: "green" },
        { label: "Pending Handovers", value: "4", detail: "Need review", icon: "⇄", color: "orange" }
      ]
    },

    staff: {
      title: "Staff Dashboard",
      description: "Manage patient information and shift activities.",
      welcome: "Stay on top of your shift activities.",
      stats: [
        { label: "Total Patients", value: "24", detail: "Available records", icon: "♙", color: "blue" },
        { label: "Pending Tasks", value: "7", detail: "Tasks to complete", icon: "✓", color: "orange" },
        { label: "Shift Handovers", value: "5", detail: "Available records", icon: "⇄", color: "green" },
        { label: "Urgent Cases", value: "3", detail: "Require attention", icon: "!", color: "purple" }
      ]
    },

    viewer: {
      title: "Viewer Dashboard",
      description: "View clinical information and hospital activity.",
      welcome: "View the latest clinical information.",
      stats: [
        { label: "Total Patients", value: "24", detail: "Patient records", icon: "♙", color: "blue" },
        { label: "Clinical Notes", value: "18", detail: "Available records", icon: "▤", color: "green" },
        { label: "Shift Handovers", value: "5", detail: "Available records", icon: "⇄", color: "orange" },
        { label: "Critical Patients", value: "3", detail: "Currently recorded", icon: "!", color: "purple" }
      ]
    }
  };

  const patients = [
    { name: "Rahul Kumar", id: "1024", status: "Stable", time: "10 min ago" },
    { name: "Priya Sharma", id: "1025", status: "Attention", time: "25 min ago" },
    { name: "Amit Mehta", id: "1026", status: "Critical", time: "1 hr ago" }
  ];

  const activities = [
    {
      title: "Clinical note updated",
      description: "A clinical note was updated for Rahul Kumar.",
      time: "10 min ago",
      icon: "N",
      color: "blue"
    },
    {
      title: "Shift handover completed",
      description: "An evening shift handover was completed.",
      time: "1 hr ago",
      icon: "✓",
      color: "green"
    },
    {
      title: "Patient record updated",
      description: "Priya Sharma's patient information was updated.",
      time: "2 hrs ago",
      icon: "P",
      color: "orange"
    }
  ];

  const notes = [
    { patient: "Rahul Kumar", type: "Progress", author: "Dr. Sharma", time: "10 min ago" },
    { patient: "Priya Sharma", type: "Observation", author: "Dr. Mehta", time: "35 min ago" },
    { patient: "Amit Mehta", type: "Assessment", author: "Dr. Sharma", time: "1 hr ago" }
  ];

  const tasks = [
    { title: "Review patient observations", patient: "Rahul Kumar", priority: "High" },
    { title: "Complete medication handover", patient: "Priya Sharma", priority: "Urgent" },
    { title: "Update shift documentation", patient: "Amit Mehta", priority: "Medium" }
  ];

  const handovers = [
    { shift: "Morning Shift", time: "08:00 AM – 04:00 PM", status: "Completed" },
    { shift: "Evening Shift", time: "04:00 PM – 12:00 AM", status: "In Progress" },
    { shift: "Night Shift", time: "12:00 AM – 08:00 AM", status: "Pending" }
  ];

  const current = dashboardInfo[role] || dashboardInfo.viewer;

  const getInitials = (name) => {
    return name
      ? name.split(" ").map(word => word[0]).join("").substring(0, 2).toUpperCase()
      : "U";
  };

  const renderPatientPanel = () => (
    <div className="panel patients-panel">
      <div className="panel-header">
        <div>
          <h2>{role === "doctor" ? "Patients Requiring Attention" : "Recent Patients"}</h2>
          <p>Sample patient records for dashboard preview</p>
        </div>
        <button className="view-button" onClick={() => navigate("/patients")}>
          View All
        </button>
      </div>

      <div className="patient-table">
        <div className="table-header">
          <span>Patient</span>
          <span>Status</span>
          <span>Last Update</span>
        </div>

        {patients.map(patient => (
          <div className="patient-row" key={patient.id}>
            <div className="patient-info">
              <div className="patient-avatar">
                {getInitials(patient.name)}
              </div>
              <div>
                <strong>{patient.name}</strong>
                <span>Patient ID: #{patient.id}</span>
              </div>
            </div>

            <span className={`status ${patient.status.toLowerCase()}`}>
              {patient.status}
            </span>

            <span className="update-time">{patient.time}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderAdminPanel = () => (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>User Distribution</h2>
          <p>Sample registered user accounts</p>
        </div>
        <button className="view-button" onClick={() => navigate("/user-management")}>
          Manage Users
        </button>
      </div>

      {[
        { label: "Administrators", count: 2, percent: 17, color: "purple" },
        { label: "Doctors", count: 4, percent: 33, color: "blue" },
        { label: "Staff", count: 3, percent: 25, color: "green" },
        { label: "Viewers", count: 3, percent: 25, color: "orange" }
      ].map(item => (
        <div className="distribution-item" key={item.label}>
          <div className="distribution-heading">
            <span>{item.label}</span>
            <strong>{item.count}</strong>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${item.color}`}
              style={{ width: `${item.percent}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );

  const renderDoctorPanel = () => (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Recent Clinical Notes</h2>
          <p>Latest clinical documentation</p>
        </div>
        <button className="view-button" onClick={() => navigate("/clinical-notes")}>
          View All
        </button>
      </div>

      {notes.map((note, index) => (
        <div className="simple-list-item" key={index}>
          <div>
            <strong>{note.patient}</strong>
            <p>{note.type} · {note.author}</p>
          </div>
          <span>{note.time}</span>
        </div>
      ))}
    </div>
  );

  const renderStaffPanel = () => (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Pending Handover Tasks</h2>
          <p>Sample tasks requiring attention</p>
        </div>
        <button className="view-button" onClick={() => navigate("/shift-handover")}>
          View All
        </button>
      </div>

      {tasks.map((task, index) => (
        <div className="simple-list-item" key={index}>
          <div>
            <strong>{task.title}</strong>
            <p>{task.patient}</p>
          </div>
          <span className={`priority ${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
        </div>
      ))}
    </div>
  );

  const renderViewerPanel = () => (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Recent Shift Handovers</h2>
          <p>Read-only handover overview</p>
        </div>
        <button className="view-button" onClick={() => navigate("/shift-handover")}>
          View All
        </button>
      </div>

      {handovers.map((handover, index) => (
        <div className="simple-list-item" key={index}>
          <div>
            <strong>{handover.shift}</strong>
            <p>{handover.time}</p>
          </div>
          <span className={`priority ${handover.status.toLowerCase().replace(" ", "-")}`}>
            {handover.status}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="app">

      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">✚</div>
          <div>
            <h2>ClinNotes</h2>
            <span>Clinical Care</span>
          </div>
        </div>

        <nav className="navigation">
          <p className="nav-title">MAIN MENU</p>

          <Link to="/" className="nav-item active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/patients" className="nav-item">
            <span>♙</span> Patients
          </Link>

          <Link to="/clinical-notes" className="nav-item">
            <span>▤</span> Clinical Notes
          </Link>

          <Link to="/shift-handover" className="nav-item">
            <span>⇄</span> Shift Handover
          </Link>

          {role === "admin" && (
            <Link to="/user-management" className="nav-item">
              <span>👥</span> User Management
            </Link>
          )}

          <p className="nav-title">ACCOUNT</p>

          <Link to="/settings" className="nav-item">
            <span>⚙</span> Settings
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-box">
            <strong>Need help?</strong>
            <p>Contact your administrator</p>
            <button type="button">Get Support</button>
          </div>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h1>{current.title}</h1>
            <p>{current.description}</p>
          </div>

          <div className="profile">
            <div className="notification">♢</div>
            <div className="avatar">{getInitials(user?.name)}</div>
            <div>
              <strong>{user?.name || "User"}</strong>
              <span>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
            </div>
            <button onClick={handleLogout} className="logout-button">
              Logout
            </button>
          </div>
        </header>

        <section className="welcome">
          <div>
            <h2>Welcome back, {user?.name?.split(" ")[0] || "User"} 👋</h2>
            <p>{current.welcome}</p>
          </div>

          <div className="welcome-actions">
            {["admin", "doctor"].includes(role) && (
              <button
                className="primary-button"
                onClick={() => navigate("/clinical-notes")}
              >
                + New Clinical Note
              </button>
            )}

            {role === "admin" && (
              <button
                className="primary-button"
                onClick={() => navigate("/user-management")}
              >
                + Manage Users
              </button>
            )}

            {role === "staff" && (
              <button
                className="primary-button"
                onClick={() => navigate("/shift-handover")}
              >
                View Shift Handovers
              </button>
            )}
          </div>
        </section>

        <section className="stats-grid">
          {current.stats.map((stat, index) => (
            <div className="stat-card" key={index}>
              <div className={`stat-icon ${stat.color}`}>
                {stat.icon}
              </div>
              <div>
                <span>{stat.label}</span>
                <h3>{stat.value}</h3>
                <small>{stat.detail}</small>
              </div>
            </div>
          ))}
        </section>

        <section className="dashboard-grid">
          {renderPatientPanel()}

          {role === "admin" && renderAdminPanel()}
          {role === "doctor" && renderDoctorPanel()}
          {role === "staff" && renderStaffPanel()}
          {role === "viewer" && renderViewerPanel()}
        </section>

        <section className="panel activity-panel">
          <div className="panel-header">
            <div>
              <h2>
                {role === "admin" ? "Recent System Activity" :
                 role === "doctor" ? "Recent Clinical Activity" :
                 role === "staff" ? "Recent Shift Activity" :
                 "Recent Hospital Activity"}
              </h2>
              <p>Sample activity records for dashboard preview</p>
            </div>
          </div>

          <div className="activity-list">
            {activities.map((activity, index) => (
              <div className="activity" key={index}>
                <div className={`activity-icon ${activity.color}`}>
                  {activity.icon}
                </div>
                <div>
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                </div>
                <span>{activity.time}</span>
              </div>
            ))}
          </div>
        </section>

        <p className="demo-notice">
          Demo dashboard data · Live database integration will be added later.
        </p>

      </main>
    </div>
  );
}

export default Dashboard;
