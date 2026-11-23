const Patient = require("../models/Patient");
const User = require("../models/User");

// =========================================
// GET ALL PATIENTS
// =========================================

const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .sort({ createdAt: -1 });

    res.status(200).json(patients);

  } catch (error) {
    console.error("Get patients error:", error);

    res.status(500).json({
      message: "Server error while fetching patients"
    });
  }
};


// =========================================
// GET PATIENT BY ID
// =========================================

const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    res.status(200).json(patient);

  } catch (error) {
    console.error("Get patient error:", error);

    res.status(500).json({
      message: "Server error while fetching patient"
    });
  }
};


// =========================================
// CREATE PATIENT
// =========================================

const createPatient = async (req, res) => {
  try {
    const {
      patientId,
      name,
      age,
      gender,
      phone,
      email,
      admissionDate,
      admissionReason,
      condition,
      status
    } = req.body;

    // Required fields
    if (!patientId || !name) {
      return res.status(400).json({
        message: "Patient ID and patient name are required"
      });
    }

    // Check duplicate Patient ID
    const existingPatient = await Patient.findOne({
      patientId: patientId.trim()
    });

    if (existingPatient) {
      return res.status(409).json({
        message: "A patient with this Patient ID already exists"
      });
    }

    const patient = await Patient.create({
      patientId: patientId.trim(),
      name: name.trim(),
      age,
      gender,
      contact: {
        phone,
        email
      },
      admissionDate,
      admissionReason,
      condition,
      status: status || "Stable"
    });

    res.status(201).json({
      message: "Patient created successfully",
      patient
    });

  } catch (error) {
    console.error("Create patient error:", error);

    // Mongoose validation error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: Object.values(error.errors)
          .map((err) => err.message)
          .join(", ")
      });
    }

    res.status(500).json({
      message: "Server error while creating patient"
    });
  }
};

// =========================================
// UPDATE PATIENT
// =========================================

const updatePatient = async (req, res) => {
  try {
    const {
      patientId,
      name,
      age,
      gender,
      phone,
      email,
      admissionDate,
      admissionReason,
      condition,
      status,
      version
    } = req.body;

    // Version is required for concurrency control
    if (version === undefined || version === null) {
      return res.status(400).json({
        message: "Patient version is required for update"
      });
    }

    const patient = await Patient.findById(
      req.params.id
    );

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    // =========================================
    // OPTIMISTIC CONCURRENCY CHECK
    // =========================================

   if (Number(version) !== patient.__v) {

  let updaterName = "Another user";
  let updaterRole = "";

  if (patient.lastUpdatedBy) {
    const lastUpdater = await User.findById(
      patient.lastUpdatedBy
    ).select("name role");

    if (lastUpdater) {
      updaterName = lastUpdater.name;
      updaterRole = lastUpdater.role;
    }
  }

  const roleLabel =
    updaterRole === "admin"
      ? "Admin"
      : updaterRole === "doctor"
      ? "Doctor"
      : updaterRole === "staff"
      ? "Staff"
      : updaterRole === "viewer"
      ? "Viewer"
      : "User";

  return res.status(409).json({
    message:
      `${updaterName} (${roleLabel}) updated this patient while you were editing. Please refresh the patient data before making your changes.`,
    conflict: true,
    currentVersion: patient.__v
  });
}
    // =========================================
    // CHECK PATIENT ID DUPLICATION
    // =========================================

    if (
      patientId &&
      patientId.trim() !== patient.patientId
    ) {
      const existingPatient = await Patient.findOne({
        patientId: patientId.trim(),
        _id: { $ne: patient._id }
      });

      if (existingPatient) {
        return res.status(409).json({
          message:
            "Another patient already uses this Patient ID"
        });
      }

      patient.patientId = patientId.trim();
    }

    // =========================================
    // UPDATE FIELDS
    // =========================================

    if (name !== undefined) {
      patient.name = name.trim();
    }

    if (age !== undefined) {
      patient.age = age;
    }

    if (gender !== undefined) {
      patient.gender = gender;
    }

    if (phone !== undefined) {
      patient.contact.phone = phone;
    }

    if (email !== undefined) {
      patient.contact.email = email;
    }

    if (admissionDate !== undefined) {
      patient.admissionDate = admissionDate;
    }

    if (admissionReason !== undefined) {
      patient.admissionReason = admissionReason;
    }

    if (condition !== undefined) {
      patient.condition = condition;
    }

    if (status !== undefined) {
      patient.status = status;
    }

    // =========================================
    // SAVE
    // =========================================
patient.lastUpdatedBy = req.user.userId;
    await patient.save();

    res.status(200).json({
      message: "Patient updated successfully",
      patient
    });

  } catch (error) {
    console.error("Update patient error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: Object.values(error.errors)
          .map((err) => err.message)
          .join(", ")
      });
    }

    res.status(500).json({
      message: "Server error while updating patient"
    });
  }
};

// =========================================
// DELETE PATIENT
// =========================================

const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(
      req.params.id
    );

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }

    await Patient.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Patient deleted successfully"
    });

  } catch (error) {
    console.error("Delete patient error:", error);

    res.status(500).json({
      message: "Server error while deleting patient"
    });
  }
};


module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient
};