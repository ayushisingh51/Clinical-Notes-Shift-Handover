import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./ShiftHandover.css";

const API_URL = "http://localhost:5001";

const emptyForm = {
  patient: "",
  shift: "Morning",
  priority: "Medium",
  status: "Pending",
  observations: "",
  pendingTasks: [],
};

export default function ShiftHandover() {
  const { user } = useAuth();

  const [handovers, setHandovers] = useState([]);
  const [patients, setPatients] = useState([]);

  const [loading, setLoading] = useState(true);
  const [patientsLoading, setPatientsLoading] =
    useState(true);

  const [formData, setFormData] =
    useState(emptyForm);

  const [taskInput, setTaskInput] = useState("");

  const [editingHandoverId, setEditingHandoverId] =
    useState(null);
  const [editingHandoverVersion, setEditingHandoverVersion] = useState(null);

  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const canManageHandovers =
    user &&
    ["admin", "doctor"].includes(user.role);


  // =========================================
  // FETCH HANDOVERS
  // =========================================

  const fetchHandovers = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/handovers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Error:", data);
        setHandovers([]);
        return;
      }

      if (Array.isArray(data)) {
        setHandovers(data);
      } else {
        setHandovers([]);
      }

    } catch (error) {
      console.error(
        "Error fetching handovers:",
        error
      );

      setHandovers([]);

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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("Error:", data);
        setPatients([]);
        return;
      }

      if (Array.isArray(data)) {
        setPatients(data);
      } else {
        setPatients([]);
      }

    } catch (error) {
      console.error(
        "Error fetching patients:",
        error
      );

      setPatients([]);

    } finally {
      setPatientsLoading(false);
    }
  };


  // =========================================
  // INITIAL LOAD
  // =========================================

  useEffect(() => {
    fetchHandovers();
    fetchPatients();
  }, []);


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
  // ADD PENDING TASK
  // =========================================

  const handleAddTask = () => {
    const task = taskInput.trim();

    if (!task) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      pendingTasks: [
        ...prev.pendingTasks,
        task,
      ],
    }));

    setTaskInput("");
  };


  // =========================================
  // REMOVE PENDING TASK
  // =========================================

  const handleRemoveTask = (index) => {
    setFormData((prev) => ({
      ...prev,

      pendingTasks:
        prev.pendingTasks.filter(
          (_, taskIndex) =>
            taskIndex !== index
        ),
    }));
  };


  // =========================================
  // ADD TASK USING ENTER
  // =========================================

  const handleTaskKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTask();
    }
  };


  // =========================================
  // CREATE / UPDATE HANDOVER
  // =========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.shift) {
      setError("Please select a shift.");
      return;
    }

    try {

      // =====================================
      // UPDATE HANDOVER
      // =====================================

      if (editingHandoverId) {

        const response = await fetch(
          `${API_URL}/api/handovers/${editingHandoverId}`,
          {
            method: "PUT",

            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify({
              patient:
                formData.patient || undefined,

              shift: formData.shift,

              priority:
                formData.priority,

              status:
                formData.status,

              observations:
                formData.observations.trim(),

              pendingTasks:
                formData.pendingTasks,
              version: editingHandoverVersion,
            }),
          }
        );

        const data = await response.json();
        if (response.status === 409) {
          setError(
            data.message ||
            "This shift handover was modified by another user. Please refresh the handover data and try again."
          );

          return;
        }

        if (!response.ok) {
          setError(
            data.message ||
            "Failed to update handover."
          );

          return;
        }

        setHandovers((prevHandovers) =>
          prevHandovers.map((handover) =>
            handover._id === data._id
              ? data
              : handover
          )
        );

        alert(
          "Shift handover updated successfully."
        );

        setEditingHandoverId(null);
        setEditingHandoverVersion(null);

        setFormData({
          ...emptyForm,
        });

        setTaskInput("");

        return;
      }


      // =====================================
      // CREATE HANDOVER
      // =====================================

      const response = await fetch(
        `${API_URL}/api/handovers`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            patient:
              formData.patient || undefined,

            shift:
              formData.shift,

            priority:
              formData.priority,

            status:
              formData.status,

            observations:
              formData.observations.trim(),

            pendingTasks:
              formData.pendingTasks,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message ||
          "Failed to create handover."
        );

        return;
      }

      setHandovers((prevHandovers) => [
        data,
        ...prevHandovers,
      ]);

      alert(
        "Shift handover created successfully."
      );

      setFormData({
        ...emptyForm,
      });

      setTaskInput("");

    } catch (error) {

      console.error(
        "Error saving handover:",
        error
      );

      setError(
        "Unable to connect to the server."
      );
    }
  };


  // =========================================
  // EDIT HANDOVER
  // =========================================

  const handleEdit = (handover) => {
    setEditingHandoverId(handover._id);
    setEditingHandoverVersion(handover.__v);

    setFormData({
      patient:
        handover.patient?._id ||
        handover.patient ||
        "",

      shift:
        handover.shift || "Morning",

      priority:
        handover.priority || "Medium",

      status:
        handover.status || "Pending",

      observations:
        handover.observations || "",

      pendingTasks:
        Array.isArray(
          handover.pendingTasks
        )
          ? handover.pendingTasks
          : [],
    });

    setTaskInput("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  // =========================================
  // CANCEL EDIT
  // =========================================

  const handleCancelEdit = () => {
    setEditingHandoverId(null);
    setEditingHandoverVersion(null);

    setFormData({
      ...emptyForm,
    });

    setTaskInput("");
    setError("");
  };


  // =========================================
  // DELETE HANDOVER
  // =========================================

  const handleDelete = async (
    handoverId
  ) => {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this shift handover?"
      );

    if (!confirmDelete) {
      return;
    }

    try {

      const response = await fetch(
        `${API_URL}/api/handovers/${handoverId}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
          "Failed to delete handover."
        );

        return;
      }

      setHandovers((prevHandovers) =>
        prevHandovers.filter(
          (handover) =>
            handover._id !== handoverId
        )
      );

      if (
        editingHandoverId ===
        handoverId
      ) {
        handleCancelEdit();
      }

      alert(
        data.message ||
        "Shift handover deleted successfully."
      );

    } catch (error) {

      console.error(
        "Error deleting handover:",
        error
      );

      alert(
        "Unable to connect to the server."
      );
    }
  };


  // =========================================
  // FORMAT DATE
  // =========================================

  const formatDate = (date) => {
    if (!date) {
      return "N/A";
    }

    const parsedDate =
      new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "N/A";
    }

    return parsedDate.toLocaleString();
  };


  return (
    <div className="shift-handover-page">

      <div className="shift-handover-container">

        {/* =====================================
            HEADER
        ===================================== */}

        <div className="shift-handover-header">

          <h1>
            Shift Handover
          </h1>

          <p>
            Manage patient handovers
            between shifts.
          </p>

        </div>


        {/* =====================================
            ADD / EDIT FORM
        ===================================== */}

        {canManageHandovers && (

          <form
            className="shift-handover-form"
            onSubmit={handleSubmit}
          >

            <h2>
              {editingHandoverId
                ? "Edit Shift Handover"
                : "Add Shift Handover"}
            </h2>


            {/* Error */}
            {error && (
              <div className="handover-error">
                {error}
              </div>
            )}


            {/* =================================
                PATIENT
            ================================= */}

            <div className="handover-form-group">

              <label>
                Patient
              </label>

              <select
                name="patient"
                value={formData.patient}
                onChange={handleChange}
                disabled={
                  patientsLoading
                }
              >

                <option value="">
                  {patientsLoading
                    ? "Loading patients..."
                    : "Select a patient"}
                </option>

                {patients.map(
                  (patient) => (
                    <option
                      key={patient._id}
                      value={patient._id}
                    >
                      {patient.patientId} -{" "}
                      {patient.name}
                    </option>
                  )
                )}

              </select>

            </div>


            {/* =================================
                SHIFT
            ================================= */}

            <div className="handover-form-group">

              <label>
                Shift *
              </label>

              <select
                name="shift"
                value={formData.shift}
                onChange={handleChange}
                required
              >

                <option value="Morning">
                  Morning
                </option>

                <option value="Afternoon">
                  Afternoon
                </option>

                <option value="Evening">
                  Evening
                </option>

                <option value="Night">
                  Night
                </option>

              </select>

            </div>


            {/* =================================
                PRIORITY
            ================================= */}

            <div className="handover-form-group">

              <label>
                Priority
              </label>

              <select
                name="priority"
                value={
                  formData.priority
                }
                onChange={handleChange}
              >

                <option value="Low">
                  Low
                </option>

                <option value="Medium">
                  Medium
                </option>

                <option value="High">
                  High
                </option>

                <option value="Urgent">
                  Urgent
                </option>

              </select>

            </div>


            {/* =================================
                STATUS
            ================================= */}

            <div className="handover-form-group">

              <label>
                Status
              </label>

              <select
                name="status"
                value={
                  formData.status
                }
                onChange={handleChange}
              >

                <option value="Pending">
                  Pending
                </option>

                <option value="In Progress">
                  In Progress
                </option>

                <option value="Completed">
                  Completed
                </option>

              </select>

            </div>


            {/* =================================
                OBSERVATIONS
            ================================= */}

            <div className="handover-form-group">

              <label>
                Observations
              </label>

              <textarea
                name="observations"
                placeholder="Enter observations for the next shift..."
                value={
                  formData.observations
                }
                onChange={handleChange}
                rows="5"
              />

            </div>


            {/* =================================
                PENDING TASKS
            ================================= */}

            <div className="handover-form-group">

              <label>
                Pending Tasks
              </label>

              <div className="task-input-row">

                <input
                  type="text"
                  placeholder="Enter a pending task"
                  value={taskInput}
                  onChange={(e) =>
                    setTaskInput(
                      e.target.value
                    )
                  }
                  onKeyDown={
                    handleTaskKeyDown
                  }
                />

                <button
                  type="button"
                  className="add-task-button"
                  onClick={
                    handleAddTask
                  }
                >
                  Add Task
                </button>

              </div>


              {/* Task List */}
              {formData.pendingTasks
                .length > 0 && (

                  <div className="pending-task-list">

                    {formData.pendingTasks.map(
                      (task, index) => (

                        <div
                          className="pending-task-item"
                          key={`${task}-${index}`}
                        >

                          <span>
                            {task}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveTask(
                                index
                              )
                            }
                          >
                            ×
                          </button>

                        </div>

                      )
                    )}

                  </div>
                )}

            </div>


            {/* =================================
                FORM BUTTONS
            ================================= */}

            <div className="handover-form-buttons">

              <button
                type="submit"
                className="handover-submit-button"
              >
                {editingHandoverId
                  ? "Update Handover"
                  : "Add Handover"}
              </button>


              {editingHandoverId && (

                <button
                  type="button"
                  className="handover-cancel-button"
                  onClick={
                    handleCancelEdit
                  }
                >
                  Cancel Edit
                </button>

              )}

            </div>

          </form>
        )}


        {/* =====================================
            HANDOVER LIST
        ===================================== */}

        {loading ? (

          <div className="handover-loading">
            Loading shift handovers...
          </div>

        ) : handovers.length === 0 ? (

          <div className="handover-empty">
            No shift handovers found.
          </div>

        ) : (

          <div className="handover-list">

            {handovers.map(
              (handover) => (

                <div
                  className="handover-card"
                  key={handover._id}
                >

                  {/* =================================
                      CARD HEADER
                  ================================= */}

                  <div className="handover-card-header">

                    <div>

                      <h3>
                        {handover.shift} Shift
                      </h3>

                      {handover.patient && (
                        <p className="handover-patient">

                          <strong>
                            Patient:
                          </strong>{" "}

                          {
                            handover.patient
                              .patientId
                          }{" "}

                          -{" "}

                          {
                            handover.patient
                              .name
                          }

                        </p>
                      )}

                      {!handover.patient && (
                        <p className="handover-patient">
                          No patient assigned
                        </p>
                      )}

                    </div>


                    {/* Priority */}
                    <span
                      className={`handover-priority priority-${(
                        handover.priority ||
                        "Medium"
                      )
                        .toLowerCase()}`}
                    >
                      {handover.priority ||
                        "Medium"}
                    </span>

                  </div>


                  {/* =================================
                      STATUS
                  ================================= */}

                  <div className="handover-status-row">

                    <span
                      className={`handover-status status-${(
                        handover.status ||
                        "Pending"
                      )
                        .toLowerCase()
                        .replace(
                          /\s+/g,
                          "-"
                        )}`}
                    >
                      {handover.status ||
                        "Pending"}
                    </span>

                  </div>


                  {/* =================================
                      OBSERVATIONS
                  ================================= */}

                  {handover.observations && (

                    <div className="handover-section">

                      <h4>
                        Observations
                      </h4>

                      <p>
                        {
                          handover.observations
                        }
                      </p>

                    </div>

                  )}


                  {/* =================================
                      PENDING TASKS
                  ================================= */}

                  {Array.isArray(
                    handover.pendingTasks
                  ) &&
                    handover.pendingTasks
                      .length > 0 && (

                      <div className="handover-section">

                        <h4>
                          Pending Tasks
                        </h4>

                        <ul>

                          {handover.pendingTasks.map(
                            (
                              task,
                              index
                            ) => (

                              <li
                                key={`${task}-${index}`}
                              >
                                {task}
                              </li>

                            )
                          )}

                        </ul>

                      </div>

                    )}


                  {/* =================================
                      FOOTER
                  ================================= */}

                  <div className="handover-footer">

                    <span>
                      <strong>
                        Created:
                      </strong>{" "}
                      {formatDate(
                        handover.timestamp ||
                        handover.createdAt
                      )}
                    </span>


                    {/* Actions */}
                    {canManageHandovers && (

                      <div className="handover-actions">

                        {/* Edit */}
                        <button
                          type="button"
                          className="handover-edit-button"
                          onClick={() =>
                            handleEdit(
                              handover
                            )
                          }
                        >
                          Edit
                        </button>


                        {/* Delete */}
                        {user?.role ===
                          "admin" && (

                            <button
                              type="button"
                              className="handover-delete-button"
                              onClick={() =>
                                handleDelete(
                                  handover._id
                                )
                              }
                            >
                              Delete
                            </button>

                          )}

                      </div>

                    )}

                  </div>

                </div>

              )
            )}

          </div>

        )}

      </div>

    </div>
  );
}