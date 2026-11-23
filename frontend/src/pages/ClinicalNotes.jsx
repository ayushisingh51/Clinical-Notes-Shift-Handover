import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./ClinicalNotes.css";

const API_URL = "http://localhost:5001";

const emptyForm = {
  patient: "",
  noteType: "Progress",
  content: "",
};

export default function ClinicalNotes() {
  const { user } = useAuth();

  const [notes, setNotes] = useState([]);
  const [patients, setPatients] = useState([]);

  const [loading, setLoading] = useState(true);
  const [patientsLoading, setPatientsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState(emptyForm);

  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteVersion, setEditingNoteVersion] = useState(null);

  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const token = localStorage.getItem("token");

  const canManageNotes =
    user && ["admin", "doctor"].includes(user.role);

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${token}`,
  });

  // =========================================
  // FETCH CLINICAL NOTES
  // =========================================

  const fetchNotes = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/clinical-notes`,
        { headers: getAuthHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch clinical notes.");
      }

      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching clinical notes:", err);
      setNotes([]);
      setError(err.message || "Unable to load clinical notes.");
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // FETCH PATIENTS
  // =========================================

  const fetchPatients = async () => {
    try {
      setPatientsLoading(true);

      const response = await fetch(
        `${API_URL}/api/patients`,
        { headers: getAuthHeaders() }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch patients.");
      }

      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching patients:", err);
      setPatients([]);
    } finally {
      setPatientsLoading(false);
    }
  };

  // =========================================
  // INITIAL LOAD
  // =========================================

  useEffect(() => {
    fetchNotes();
    fetchPatients();
  }, []);

  // =========================================
  // STATISTICS
  // =========================================

  const stats = useMemo(() => {
    return {
      total: notes.length,
      progress: notes.filter(
        (note) => note.noteType === "Progress"
      ).length,
      assessment: notes.filter(
        (note) => note.noteType === "Assessment"
      ).length,
      observation: notes.filter(
        (note) => note.noteType === "Observation"
      ).length,
    };
  }, [notes]);

  // =========================================
  // SEARCH AND FILTER
  // =========================================

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const patientName = note.patient?.name || "";
      const patientId = note.patient?.patientId || "";
      const author = note.author || "";
      const content = note.content || "";
      const noteType = note.noteType || "";

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        patientName.toLowerCase().includes(search) ||
        patientId.toLowerCase().includes(search) ||
        author.toLowerCase().includes(search) ||
        content.toLowerCase().includes(search);

      const matchesType =
        typeFilter === "All" || noteType === typeFilter;

      return matchesSearch && matchesType;
    });
  }, [notes, searchTerm, typeFilter]);

  // =========================================
  // HANDLE FORM CHANGE
  // =========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // =========================================
  // RESET FORM
  // =========================================

  const resetForm = () => {
    setEditingNoteId(null);
    setEditingNoteVersion(null);
    setFormData({ ...emptyForm });
    setError("");
  };

  // =========================================
  // CREATE / UPDATE NOTE
  // =========================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.patient) {
      setError("Please select a patient.");
      return;
    }

    if (!formData.content.trim()) {
      setError("Please enter clinical note content.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = Boolean(editingNoteId);

      const url = isEditing
        ? `${API_URL}/api/clinical-notes/${editingNoteId}`
        : `${API_URL}/api/clinical-notes`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          patient: formData.patient,
          author: user?.name,
          noteType: formData.noteType,
          content: formData.content.trim(),
          ...(isEditing && {
            version: editingNoteVersion,
          }),
        }),
      });

      const data = await response.json();

      if (response.status === 409) {
        setError(
          data.message ||
            "This note was modified by another user. Refresh the data before trying again."
        );
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Failed to ${isEditing ? "update" : "create"} clinical note.`
        );
      }

      // Fetch again so populated patient details and __v stay current.
      await fetchNotes();

      resetForm();

      alert(
        isEditing
          ? "Clinical note updated successfully."
          : "Clinical note created successfully."
      );
    } catch (err) {
      console.error("Error saving clinical note:", err);
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  };

  // =========================================
  // EDIT NOTE
  // =========================================

  const handleEdit = (note) => {
    setEditingNoteId(note._id);
    setEditingNoteVersion(note.__v);

    setFormData({
      patient: note.patient?._id || note.patient || "",
      noteType: note.noteType || "Progress",
      content: note.content || "",
    });

    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // =========================================
  // DELETE NOTE
  // =========================================

  const handleDelete = async (noteId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this clinical note?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/api/clinical-notes/${noteId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete clinical note."
        );
      }

      setNotes((prev) =>
        prev.filter((note) => note._id !== noteId)
      );

      if (editingNoteId === noteId) {
        resetForm();
      }

      alert(data.message || "Clinical note deleted successfully.");
    } catch (err) {
      console.error("Error deleting clinical note:", err);
      alert(err.message || "Unable to connect to the server.");
    }
  };

  // =========================================
  // FORMAT DATE
  // =========================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // =========================================
  // GET INITIALS
  // =========================================

  const getInitials = (name) => {
    if (!name) return "P";

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  };

  return (
    <div className="clinical-notes-page">
      <div className="clinical-notes-container">

        {/* HEADER */}

        <div className="clinical-notes-header">
          <div>
            <div className="clinical-notes-breadcrumb">
              Workspace / Clinical Notes
            </div>

            <h1>Clinical Notes</h1>

            <p>
              Create, review and manage patient clinical documentation.
            </p>
          </div>

          <button
            type="button"
            className="clinical-refresh-button"
            onClick={() => {
              fetchNotes();
              fetchPatients();
            }}
            disabled={loading || patientsLoading}
          >
            ↻ Refresh
          </button>
        </div>

        {/* STATISTICS */}

        <div className="clinical-stats-grid">

          <div className="clinical-stat-card">
            <div className="clinical-stat-top">
              <span>Total Notes</span>
              <div className="clinical-stat-icon blue">▤</div>
            </div>
            <h2>{stats.total}</h2>
            <p>All clinical records</p>
          </div>

          <div className="clinical-stat-card">
            <div className="clinical-stat-top">
              <span>Progress Notes</span>
              <div className="clinical-stat-icon green">↗</div>
            </div>
            <h2>{stats.progress}</h2>
            <p>Patient progress records</p>
          </div>

          <div className="clinical-stat-card">
            <div className="clinical-stat-top">
              <span>Assessments</span>
              <div className="clinical-stat-icon orange">✓</div>
            </div>
            <h2>{stats.assessment}</h2>
            <p>Clinical assessments</p>
          </div>

          <div className="clinical-stat-card">
            <div className="clinical-stat-top">
              <span>Observations</span>
              <div className="clinical-stat-icon purple">◉</div>
            </div>
            <h2>{stats.observation}</h2>
            <p>Patient observations</p>
          </div>

        </div>

        {/* CREATE / EDIT FORM */}

        {canManageNotes && (
          <form
            className="clinical-note-form"
            onSubmit={handleSubmit}
          >
            <div className="clinical-form-heading">
              <div>
                <span className="clinical-section-label">
                  NOTE MANAGEMENT
                </span>

                <h2>
                  {editingNoteId
                    ? "Edit Clinical Note"
                    : "Create Clinical Note"}
                </h2>

                <p>
                  Record important clinical information for a patient.
                </p>
              </div>

              <div className="clinical-form-heading-icon">
                +
              </div>
            </div>

            {error && (
              <div className="clinical-note-error">
                <span>!</span>
                {error}
              </div>
            )}

            <div className="clinical-form-grid">

              <div className="clinical-form-group">
                <label>Patient *</label>

                <select
                  name="patient"
                  value={formData.patient}
                  onChange={handleChange}
                  required
                  disabled={patientsLoading}
                >
                  <option value="">
                    {patientsLoading
                      ? "Loading patients..."
                      : "Select a patient"}
                  </option>

                  {patients.map((patient) => (
                    <option
                      key={patient._id}
                      value={patient._id}
                    >
                      {patient.patientId} - {patient.name}
                    </option>
                  ))}
                </select>

                {!patientsLoading && patients.length === 0 && (
                  <small>No patients available. Add a patient first.</small>
                )}
              </div>

              <div className="clinical-form-group">
                <label>Note Type *</label>

                <select
                  name="noteType"
                  value={formData.noteType}
                  onChange={handleChange}
                  required
                >
                  <option value="Progress">Progress</option>
                  <option value="Assessment">Assessment</option>
                  <option value="Observation">Observation</option>
                  <option value="Discharge">Discharge</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="clinical-form-group clinical-full-width">
                <label>Clinical Note *</label>

                <textarea
                  name="content"
                  placeholder="Enter detailed clinical information..."
                  value={formData.content}
                  onChange={handleChange}
                  rows={5}
                  required
                />

                <small>
                  Include relevant clinical details in clear, structured language.
                </small>
              </div>

            </div>

            <div className="clinical-form-buttons">
              <button
                type="submit"
                className="clinical-submit-button"
                disabled={saving || patientsLoading || patients.length === 0}
              >
                {saving
                  ? "Saving..."
                  : editingNoteId
                    ? "Update Note"
                    : "Create Note"}
              </button>

              {editingNoteId && (
                <button
                  type="button"
                  className="clinical-cancel-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        )}

        {/* NOTES LIST */}

        <div className="clinical-notes-panel">

          <div className="clinical-list-heading">
            <div>
              <span className="clinical-section-label">
                PATIENT DOCUMENTATION
              </span>

              <h2>Clinical Records</h2>

              <p>
                View and find clinical notes across patients.
              </p>
            </div>

            <span className="clinical-total-label">
              {filteredNotes.length} of {notes.length} notes
            </span>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="clinical-toolbar">

            <div className="clinical-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search by patient, ID, author or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="clinical-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Note Types</option>
              <option value="Progress">Progress</option>
              <option value="Assessment">Assessment</option>
              <option value="Observation">Observation</option>
              <option value="Discharge">Discharge</option>
              <option value="Other">Other</option>
            </select>

          </div>

          {/* LOADING */}

          {loading ? (
            <div className="clinical-empty-state">
              <div className="clinical-spinner"></div>
              <p>Loading clinical notes...</p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="clinical-empty-state">
              <div className="clinical-empty-icon">▤</div>

              <h3>
                {notes.length === 0
                  ? "No clinical notes found"
                  : "No matching notes"}
              </h3>

              <p>
                {notes.length === 0
                  ? "Clinical notes will appear here once they are created."
                  : "Try changing your search or filter."}
              </p>

              {(searchTerm || typeFilter !== "All") && (
                <button
                  type="button"
                  className="clinical-clear-button"
                  onClick={() => {
                    setSearchTerm("");
                    setTypeFilter("All");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (

            <div className="clinical-notes-list">

              {filteredNotes.map((note) => {
                const patientName =
                  note.patient?.name || "Patient details unavailable";

                const patientId =
                  note.patient?.patientId || "N/A";

                const noteTypeClass = (
                  note.noteType || "Other"
                ).toLowerCase();

                return (
                  <article
                    className="clinical-note-card"
                    key={note._id}
                  >

                    <div className="clinical-card-main">

                      <div className="clinical-card-avatar">
                        {getInitials(patientName)}
                      </div>

                      <div className="clinical-card-content">

                        <div className="clinical-card-top">

                          <div>
                            <h3>{patientName}</h3>

                            <p className="clinical-patient-id">
                              Patient ID: {patientId}
                            </p>
                          </div>

                          <span
                            className={`clinical-note-type type-${noteTypeClass}`}
                          >
                            {note.noteType || "Other"}
                          </span>

                        </div>

                        <div className="clinical-note-body">
                          {note.content}
                        </div>

                        <div className="clinical-note-metadata">

                          <span>
                            <strong>Author:</strong>{" "}
                            {note.author || "N/A"}
                          </span>

                          <span>
                            <strong>Date:</strong>{" "}
                            {formatDate(note.timestamp || note.createdAt)}
                          </span>

                        </div>

                      </div>

                    </div>

                    {canManageNotes && (
                      <div className="clinical-note-actions">

                        <button
                          type="button"
                          className="clinical-edit-button"
                          onClick={() => handleEdit(note)}
                        >
                          Edit
                        </button>

                        {user?.role === "admin" && (
                          <button
                            type="button"
                            className="clinical-delete-button"
                            onClick={() => handleDelete(note._id)}
                          >
                            Delete
                          </button>
                        )}

                      </div>
                    )}

                  </article>
                );
              })}

            </div>
          )}

        </div>

        <div className="clinical-notes-footer">
          Clinical Notes Management
        </div>

      </div>
    </div>
  );
}