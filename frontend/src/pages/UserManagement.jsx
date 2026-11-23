
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import "./UserManagement.css";

const API_URL = "http://localhost:5001";

export default function UserManagement() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("viewer");

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const token = localStorage.getItem("token");

  const getUserId = (item) => item?._id || item?.id;

  const isCurrentUser = (item) => {
    const currentId = getUserId(user);
    return currentId && getUserId(item) === currentId;
  };

  // FETCH USERS
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch users");
      }

      if (!Array.isArray(data)) {
        throw new Error("Unexpected users response from server");
      }

      setUsers(data);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError(err.message || "Unable to load users");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [user, fetchUsers]);

  // CREATE USER
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !password || !role) {
      setError("Please complete all fields.");
      return;
    }

    try {
      setCreating(true);

      const response = await fetch(`${API_URL}/api/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create user");
      }

      setSuccess("User created successfully.");

      setName("");
      setEmail("");
      setPassword("");
      setRole("viewer");

      await fetchUsers();
    } catch (err) {
      console.error("Error creating user:", err);
      setError(err.message || "Unable to create user");
    } finally {
      setCreating(false);
    }
  };

  // ACTIVATE / DEACTIVATE USER
  const handleStatusChange = async (item) => {
    const userId = getUserId(item);

    if (!userId || isCurrentUser(item)) return;

    const newStatus = !item.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus ? "activate" : "deactivate"} ${item.name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setUpdatingId(userId);

    try {
      const response = await fetch(
        `${API_URL}/api/users/${userId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            isActive: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update user status"
        );
      }

      setUsers((previousUsers) =>
        previousUsers.map((existingUser) =>
          getUserId(existingUser) === userId
            ? {
                ...existingUser,
                isActive: data.user?.isActive ?? newStatus,
              }
            : existingUser
        )
      );

      setSuccess(
        `${item.name} has been ${newStatus ? "activated" : "deactivated"}.`
      );
    } catch (err) {
      console.error("Error updating user status:", err);
      setError(err.message || "Unable to update user status");
    } finally {
      setUpdatingId(null);
    }
  };

  // SUMMARY COUNTS
  const activeUsers = users.filter((item) => item.isActive).length;
  const inactiveUsers = users.filter((item) => !item.isActive).length;
  const adminUsers = users.filter((item) => item.role === "admin").length;

  // SEARCH AND FILTER
  const filteredUsers = useMemo(() => {
    return users.filter((item) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        (item.name || "").toLowerCase().includes(searchText) ||
        (item.email || "").toLowerCase().includes(searchText);

      const matchesRole =
        roleFilter === "all" || item.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && item.isActive) ||
        (statusFilter === "inactive" && !item.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const getInitials = (fullName) => {
    return (fullName || "User")
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  // ACCESS CHECK
  if (!user || user.role !== "admin") {
    return (
      <div className="user-management-page">
        <div className="um-access-denied">
          <span>🔒</span>
          <h2>Access Denied</h2>
          <p>Only administrators can access User Management.</p>
          <Link to="/dashboard">Return to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="user-management-page">
      <div className="user-management-container">

        {/* PAGE HEADER */}
        <header className="um-page-header">
          <div>
            <div className="um-breadcrumb">
              <Link to="/admin-dashboard">Dashboard</Link>
              <span>/</span>
              <span>User Management</span>
            </div>

            <h1>User Management</h1>
            <p>
              Manage system users, account status, and access roles.
            </p>
          </div>

          <div className="um-admin-profile">
            <div className="um-admin-avatar">
              {getInitials(user.name)}
            </div>
            <div>
              <strong>{user.name || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        {/* SUMMARY CARDS */}
        <section className="um-stats-grid">
          <div className="um-stat-card">
            <div className="um-stat-icon blue">♟</div>
            <div>
              <span>Total Users</span>
              <h2>{loading ? "—" : users.length}</h2>
              <small>Registered accounts</small>
            </div>
          </div>

          <div className="um-stat-card">
            <div className="um-stat-icon green">✓</div>
            <div>
              <span>Active Users</span>
              <h2>{loading ? "—" : activeUsers}</h2>
              <small>Currently enabled</small>
            </div>
          </div>

          <div className="um-stat-card">
            <div className="um-stat-icon red">⊘</div>
            <div>
              <span>Inactive Users</span>
              <h2>{loading ? "—" : inactiveUsers}</h2>
              <small>Currently disabled</small>
            </div>
          </div>

          <div className="um-stat-card">
            <div className="um-stat-icon purple">♛</div>
            <div>
              <span>Administrators</span>
              <h2>{loading ? "—" : adminUsers}</h2>
              <small>Admin accounts</small>
            </div>
          </div>
        </section>

        {/* NOTIFICATIONS */}
        {error && (
          <div className="um-alert error" role="alert">
            <span>!</span>
            {error}
            <button onClick={() => setError("")} aria-label="Dismiss error">
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="um-alert success" role="status">
            <span>✓</span>
            {success}
            <button onClick={() => setSuccess("")} aria-label="Dismiss message">
              ×
            </button>
          </div>
        )}

        {/* CREATE USER */}
        <section className="um-panel">
          <div className="um-panel-heading">
            <div className="um-heading-icon">＋</div>
            <div>
              <h2>Create New User</h2>
              <p>Add a new account and assign its system role.</p>
            </div>
          </div>

          <form className="um-create-form" onSubmit={handleSubmit}>
            <div className="um-form-grid">

              <div className="um-form-field">
                <label htmlFor="um-name">Full Name</label>
                <input
                  id="um-name"
                  type="text"
                  placeholder="Enter full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="um-form-field">
                <label htmlFor="um-email">Email Address</label>
                <input
                  id="um-email"
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="um-form-field">
                <label htmlFor="um-password">Password</label>
                <input
                  id="um-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
              </div>

              <div className="um-form-field">
                <label htmlFor="um-role">Assign Role</label>
                <select
                  id="um-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="viewer">Viewer</option>
                  <option value="staff">Staff</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

            </div>

            <div className="um-form-footer">
              <p>New users will be added to your system user list.</p>
              <button
                type="submit"
                className="um-create-button"
                disabled={creating}
              >
                {creating ? "Creating..." : "＋ Create User"}
              </button>
            </div>
          </form>
        </section>

        {/* ALL USERS */}
        <section className="um-panel um-users-panel">
          <div className="um-users-heading">
            <div>
              <h2>All Users</h2>
              <p>View and manage registered system accounts.</p>
            </div>

            <button
              className="um-refresh-button"
              onClick={fetchUsers}
              disabled={loading}
            >
              ↻ Refresh
            </button>
          </div>

          {/* SEARCH AND FILTERS */}
          <div className="um-toolbar">
            <div className="um-search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="doctor">Doctor</option>
              <option value="staff">Staff</option>
              <option value="viewer">Viewer</option>
            </select>

            <select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="um-results-count">
            Showing <strong>{filteredUsers.length}</strong> of{" "}
            <strong>{users.length}</strong> users
          </div>

          {/* USERS TABLE */}
          {loading ? (
            <div className="um-empty-state">
              <div className="um-loader"></div>
              <h3>Loading users...</h3>
              <p>Please wait while we retrieve user accounts.</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="um-empty-state">
              <span>♟</span>
              <h3>No users found</h3>
              <p>Try changing your search or filter settings.</p>
              <button
                onClick={() => {
                  setSearch("");
                  setRoleFilter("all");
                  setStatusFilter("all");
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="um-table-wrapper">
              <table className="um-users-table">
                <thead>
                  <tr>
                    <th>USER</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>ACCOUNT</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((item) => {
                    const itemId = getUserId(item);
                    const currentUser = isCurrentUser(item);

                    return (
                      <tr key={itemId}>
                        <td>
                          <div className="um-user-cell">
                            <div className="um-user-avatar">
                              {getInitials(item.name)}
                            </div>

                            <div className="um-user-details">
                              <strong>
                                {item.name || "Unnamed User"}
                                {currentUser && (
                                  <span className="um-you-tag">You</span>
                                )}
                              </strong>
                              <span>{item.email}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className={`um-role-badge ${item.role}`}>
                            {item.role || "Unknown"}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`um-status-badge ${
                              item.isActive ? "active" : "inactive"
                            }`}
                          >
                            <span></span>
                            {item.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="um-account-date">
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "—"}
                        </td>

                        <td>
                          {currentUser ? (
                            <span className="um-current-account">
                              Current account
                            </span>
                          ) : (
                            <button
                              className={`um-status-action ${
                                item.isActive ? "deactivate" : "activate"
                              }`}
                              onClick={() => handleStatusChange(item)}
                              disabled={updatingId === itemId}
                            >
                              {updatingId === itemId
                                ? "Updating..."
                                : item.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="um-footer">
          ClinNotes · Clinical Notes & Shift Handover System
        </footer>

      </div>
    </div>
  );
}
