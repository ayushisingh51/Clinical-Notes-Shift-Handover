
import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./Patients.css";

// Keep this consistent with your actual backend port.
const API_URL = "http://localhost:5001";

const emptyForm = {
  patientId: "",
  name: "",
  age: "",
  gender: "",
  phone: "",
  email: "",
  admissionDate: "",
  admissionReason: "",
  condition: "",
  status: "Stable",
};

export default function Patients() {
  const { user } = useAuth();

  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({ ...emptyForm });
  const [editingPatientId, setEditingPatientId] = useState(null);
  const [editingPatientVersion, setEditingPatientVersion] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [error, setError] = useState("");

  const canManagePatients =
    user && ["admin", "doctor"].includes(user.role);

  const canDeletePatients = user?.role === "admin";

  const getAuthHeaders = (includeContentType = false) => {
    const currentToken = localStorage.getItem("token");

    return {
      ...(includeContentType
        ? { "Content-Type": "application/json" }
        : {}),
      Authorization: `Bearer ${currentToken}`,
    };
  };

  // =========================================
  // FETCH PATIENTS
  // =========================================

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/patients`, {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch patients.");
      }

      const patientList = Array.isArray(data)
        ? data
        : Array.isArray(data.patients)
          ? data.patients
          : [];

      setPatients(patientList);
    } catch (err) {
      console.error("Error fetching patients:", err);
      setPatients([]);
      setError(err.message || "Unable to load patient records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
    // Fetch once when the page is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =========================================
  // SEARCH AND FILTER
  // =========================================

  const filteredPatients = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return patients.filter((patient) => {
      const matchesSearch =
        !search ||
        patient.name?.toLowerCase().includes(search) ||
        patient.patientId?.toLowerCase().includes(search) ||
        patient.contact?.email?.toLowerCase().includes(search) ||
        patient.contact?.phone?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        patient.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [patients, searchTerm, statusFilter]);

  // =========================================
  // STATISTICS
  // =========================================

  const patientStats = useMemo(() => ({
    total: patients.length,
    stable: patients.filter((p) => p.status === "Stable").length,
    attention: patients.filter((p) => p.status === "Attention").length,
    critical: patients.filter((p) => p.status === "Critical").length,
  }), [patients]);

  // =========================================
  // FORM HANDLING
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const formatDateForInput = (date) => {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    const year = parsedDate.getFullYear();
    const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
    const day = String(parsedDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setEditingPatientId(null);
    setEditingPatientVersion(null);
  };

  // =========================================
  // EDIT PATIENT
  // =========================================

  const handleEdit = (patient) => {
    setEditingPatientId(patient._id);
    setEditingPatientVersion(patient.__v ?? 0);

    setFormData({
      patientId: patient.patientId || "",
      name: patient.name || "",
      age:
        patient.age !== undefined && patient.age !== null
          ? String(patient.age)
          : "",
      gender: patient.gender || "",
      phone: patient.contact?.phone || "",
      email: patient.contact?.email || "",
      admissionDate: formatDateForInput(patient.admissionDate),
      admissionReason: patient.admissionReason || "",
      condition: patient.condition || "",
      status: patient.status || "Stable",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // =========================================
  // ADD / UPDATE PATIENT
  // =========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.patientId.trim() || !formData.name.trim()) {
      alert("Patient ID and patient name are required.");
      return;
    }

    const payload = {
      patientId: formData.patientId.trim(),
      name: formData.name.trim(),
      age: formData.age === "" ? undefined : Number(formData.age),
      gender: formData.gender || undefined,

      // Patient schema expects these fields inside contact.
      contact: {
        phone: formData.phone.trim(),
        email: formData.email.trim(),
      },

      admissionDate: formData.admissionDate || undefined,
      admissionReason: formData.admissionReason.trim(),
      condition: formData.condition.trim(),
      status: formData.status,
    };

    if (editingPatientId) {
      payload.version = editingPatientVersion;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingPatientId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/patients/${editingPatientId}`
          : `${API_URL}/api/patients`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: getAuthHeaders(true),
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (response.status === 409) {
        alert(
          data.message ||
          "This patient was modified by another user. The list will be refreshed."
        );

        await fetchPatients();
        resetForm();
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          `Failed to ${isEditing ? "update" : "create"} patient.`
        );
      }

      if (data.patient) {
        if (isEditing) {
          setPatients((previous) =>
            previous.map((patient) =>
              patient._id === data.patient._id
                ? data.patient
                : patient
            )
          );
        } else {
          setPatients((previous) => [
            data.patient,
            ...previous,
          ]);
        }
      } else {
        await fetchPatients();
      }

      alert(
        data.message ||
        `Patient ${isEditing ? "updated" : "created"} successfully.`
      );

      resetForm();
    } catch (err) {
      console.error("Error saving patient:", err);
      alert(err.message || "Unable to save patient.");
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // DELETE PATIENT
  // =========================================

  const handleDelete = async (patientId) => {
    if (!canDeletePatients) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this patient record?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/api/patients/${patientId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete patient.");
      }

      setPatients((previous) =>
        previous.filter((patient) => patient._id !== patientId)
      );

      if (editingPatientId === patientId) {
        resetForm();
      }

      alert(data.message || "Patient deleted successfully.");
    } catch (err) {
      console.error("Error deleting patient:", err);
      alert(err.message || "Unable to delete patient.");
    }
  };

  // =========================================
  // HELPERS
  // =========================================

  const getInitials = (name) => {
    if (!name) return "P";

    return name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "—"
      : parsedDate.toLocaleDateString();
  };

  const getStatusClass = (status) => {
    return (status || "Stable").toLowerCase();
  };

  // =========================================
  // ACCESS DENIED
  // =========================================

  if (!user) {
    return (
      <div className="patients-page">
        <div className="patients-empty-state">
          <h2>Authentication required</h2>
          <p>Please log in to view patient records.</p>
        </div>
      </div>
    );
  }

  // =========================================
  // PAGE
  // =========================================

  return (
    <div className="patients-page">
      <div className="patients-container">

        {/* HEADER */}
        <header className="patients-header">
          <div>
            <div className="patients-breadcrumb">
              <span>ClinNotes</span>
              <span>/</span>
              <strong>Patients</strong>
            </div>

            <h1>Patient Management</h1>
            <p>
              View and manage patient information and admission records.
            </p>
          </div>

          <button
            type="button"
            className="patients-refresh-button"
            onClick={fetchPatients}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </header>

        {/* STATISTICS */}
        <section className="patients-stats-grid">
          <div className="patients-stat-card">
            <div className="patients-stat-icon blue">♙</div>
            <div>
              <span>Total Patients</span>
              <h2>{patientStats.total}</h2>
              <small>All patient records</small>
            </div>
          </div>

          <div className="patients-stat-card">
            <div className="patients-stat-icon green">✓</div>
            <div>
              <span>Stable</span>
              <h2>{patientStats.stable}</h2>
              <small>Stable condition</small>
            </div>
          </div>

          <div className="patients-stat-card">
            <div className="patients-stat-icon orange">!</div>
            <div>
              <span>Attention</span>
              <h2>{patientStats.attention}</h2>
              <small>Needs attention</small>
            </div>
          </div>

          <div className="patients-stat-card">
            <div className="patients-stat-icon red">⚠</div>
            <div>
              <span>Critical</span>
              <h2>{patientStats.critical}</h2>
              <small>Critical condition</small>
            </div>
          </div>
        </section>

        {/* ERROR */}
        {error && (
          <div className="patients-alert error">
            <span>!</span>
            <p>{error}</p>
            <button type="button" onClick={fetchPatients}>
              Retry
            </button>
          </div>
        )}

        {/* ADD / EDIT FORM */}
        {canManagePatients && (
          <section className="patients-panel" id="patient-form">
            <div className="patients-panel-heading">
              <div className="patients-heading-icon">
                {editingPatientId ? "✎" : "+"}
              </div>

              <div>
                <h2>
                  {editingPatientId ? "Edit Patient" : "Add New Patient"}
                </h2>
                <p>
                  {editingPatientId
                    ? "Update the selected patient's information."
                    : "Enter the details below to register a patient."}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="patients-form-grid">
                <div className="patients-form-field">
                  <label htmlFor="patientId">Patient ID *</label>
                  <input
                    id="patientId"
                    name="patientId"
                    value={formData.patientId}
                    onChange={handleChange}
                    placeholder="e.g. P001"
                    required
                  />
                </div>

                <div className="patients-form-field">
                  <label htmlFor="name">Patient Name *</label>
                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter patient name"
                    required
                  />
                </div>

                <div className="patients-form-field">
                  <label htmlFor="age">Age</label>
                  <input
                    id="age"
                    name="age"
                    type="number"
                    min="0"
                    max="130"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                  />
                </div>

                <div className="patients-form-field">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">
                      Prefer not to say
                    </option>
                  </select>
                </div>

                <div className="patients-form-field">
                  <label htmlFor="phone">Phone</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="patients-form-field">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="patients-form-field">
                  <label htmlFor="admissionDate">Admission Date</label>
                  <input
                    id="admissionDate"
                    name="admissionDate"
                    type="date"
                    value={formData.admissionDate}
                    onChange={handleChange}
                  />
                </div>

                <div className="patients-form-field">
                  <label htmlFor="status">Patient Status</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Stable">Stable</option>
                    <option value="Attention">Attention</option>
                    <option value="Critical">Critical</option>
                    <option value="Discharged">Discharged</option>
                  </select>
                </div>

                <div className="patients-form-field full">
                  <label htmlFor="admissionReason">Admission Reason</label>
                  <textarea
                    id="admissionReason"
                    name="admissionReason"
                    rows="3"
                    value={formData.admissionReason}
                    onChange={handleChange}
                    placeholder="Enter reason for admission"
                  />
                </div>

                <div className="patients-form-field full">
                  <label htmlFor="condition">Current Condition</label>
                  <textarea
                    id="condition"
                    name="condition"
                    rows="3"
                    value={formData.condition}
                    onChange={handleChange}
                    placeholder="Enter patient's current condition"
                  />
                </div>
              </div>

              <div className="patients-form-footer">
                <p>* Required fields</p>

                <div>
                  {editingPatientId && (
                    <button
                      type="button"
                      className="patients-cancel-button"
                      onClick={resetForm}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  )}

                  <button
                    type="submit"
                    className="patients-submit-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingPatientId
                        ? "Update Patient"
                        : "+ Add Patient"}
                  </button>
                </div>
              </div>
            </form>
          </section>
        )}

        {/* PATIENT LIST */}
        <section className="patients-panel">
          <div className="patients-list-heading">
            <div>
              <h2>Patient Records</h2>
              <p>Browse and manage available patient records.</p>
            </div>

            <span className="patients-total-label">
              {filteredPatients.length} shown
            </span>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="patients-toolbar">
            <div className="patients-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search by name, ID, email or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter patients by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Stable">Stable</option>
              <option value="Attention">Attention</option>
              <option value="Critical">Critical</option>
              <option value="Discharged">Discharged</option>
            </select>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="patients-empty-state">
              <div className="patients-spinner" />
              <p>Loading patient records...</p>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="patients-empty-state">
              <span className="patients-empty-icon">♙</span>
              <h3>
                {patients.length === 0
                  ? "No patients found"
                  : "No matching patients"}
              </h3>
              <p>
                {patients.length === 0
                  ? "Patient records will appear here once added."
                  : "Try changing your search or status filter."}
              </p>
              {(searchTerm || statusFilter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("All");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="patients-record-list">
              {filteredPatients.map((patient) => (
                <article className="patients-record-card" key={patient._id}>
                  <div className="patients-record-avatar">
                    {getInitials(patient.name)}
                  </div>

                  <div className="patients-record-content">
                    <div className="patients-record-top">
                      <div>
                        <h3>{patient.name || "Unnamed patient"}</h3>
                        <span className="patients-record-id">
                          ID: {patient.patientId || "—"}
                        </span>
                      </div>

                      <span
                        className={`patients-status ${getStatusClass(
                          patient.status
                        )}`}
                      >
                        <i />
                        {patient.status || "Stable"}
                      </span>
                    </div>

                    <div className="patients-record-meta">
                      {patient.age !== undefined &&
                        patient.age !== null && (
                          <span>Age: {patient.age}</span>
                        )}

                      {patient.gender && (
                        <span>{patient.gender}</span>
                      )}

                      {patient.contact?.phone && (
                        <span>☎ {patient.contact.phone}</span>
                      )}

                      {patient.contact?.email && (
                        <span>✉ {patient.contact.email}</span>
                      )}
                    </div>

                    <div className="patients-record-details">
                      <p>
                        <strong>Admission Date:</strong>{" "}
                        {formatDate(patient.admissionDate)}
                      </p>

                      {patient.admissionReason && (
                        <p>
                          <strong>Admission Reason:</strong>{" "}
                          {patient.admissionReason}
                        </p>
                      )}

                      {patient.condition && (
                        <p>
                          <strong>Current Condition:</strong>{" "}
                          {patient.condition}
                        </p>
                      )}
                    </div>
                  </div>

                  {canManagePatients && (
                    <div className="patients-record-actions">
                      <button
                        type="button"
                        className="patients-edit-button"
                        onClick={() => handleEdit(patient)}
                      >
                        Edit
                      </button>

                      {canDeletePatients && (
                        <button
                          type="button"
                          className="patients-delete-button"
                          onClick={() => handleDelete(patient._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="patients-footer">
          ClinNotes · Clinical Notes & Shift Handover System
        </footer>
      </div>
    </div>
  );
}
