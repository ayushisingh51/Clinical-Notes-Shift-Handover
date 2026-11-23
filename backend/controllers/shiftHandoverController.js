const ShiftHandover = require("../models/ShiftHandover");
const Patient = require("../models/Patient");
const User = require("../models/User");

// =========================================
// GET ALL SHIFT HANDOVERS
// =========================================

const getHandovers = async (req, res, next) => {
  try {
    const handovers = await ShiftHandover.find()
      .populate("patient", "patientId name")
      .sort({ timestamp: -1 });

    res.status(200).json(handovers);

  } catch (error) {
    console.error(
      "Get handovers error:",
      error
    );

    next(error);
  }
};


// =========================================
// GET HANDOVER BY ID
// =========================================

const getHandoverById = async (
  req,
  res,
  next
) => {
  try {
    const handover =
      await ShiftHandover.findById(
        req.params.id
      ).populate(
        "patient",
        "patientId name"
      );

    if (!handover) {
      return res.status(404).json({
        message:
          "Shift handover not found"
      });
    }

    res.status(200).json(handover);

  } catch (error) {
    console.error(
      "Get handover error:",
      error
    );

    next(error);
  }
};


// =========================================
// CREATE SHIFT HANDOVER
// =========================================

const createHandover = async (
  req,
  res,
  next
) => {
  try {

    const {
      patient,
      shift,
      priority,
      status,
      observations,
      pendingTasks
    } = req.body;


    // -------------------------------------
    // Shift is required
    // -------------------------------------

    if (!shift) {
      return res.status(400).json({
        message: "Shift is required"
      });
    }


    // -------------------------------------
    // Validate patient if supplied
    // -------------------------------------

    if (patient) {

      const existingPatient =
        await Patient.findById(patient);

      if (!existingPatient) {
        return res.status(404).json({
          message:
            "Patient not found"
        });
      }
    }


    // -------------------------------------
    // Validate pending tasks
    // -------------------------------------

    let formattedTasks = [];

    if (Array.isArray(pendingTasks)) {
      formattedTasks = pendingTasks
        .map((task) =>
          String(task).trim()
        )
        .filter(Boolean);
    }


    // -------------------------------------
    // Create handover
    // -------------------------------------

    const handover =
      await ShiftHandover.create({
        patient: patient || undefined,

        shift: shift.trim(),

        priority:
          priority || "Medium",

        status:
          status || "Pending",

        observations:
          observations
            ? observations.trim()
            : "",

        pendingTasks:
          formattedTasks
      });


    // -------------------------------------
    // Populate patient
    // -------------------------------------

    const populatedHandover =
      await handover.populate(
        "patient",
        "patientId name"
      );


    res.status(201).json(
      populatedHandover
    );

  } catch (error) {

    console.error(
      "Create handover error:",
      error
    );

    if (
      error.name ===
      "ValidationError"
    ) {
      return res.status(400).json({
        message: Object.values(
          error.errors
        )
          .map(
            (err) => err.message
          )
          .join(", ")
      });
    }

    next(error);
  }
};

// =========================================
// UPDATE SHIFT HANDOVER
// =========================================

const updateHandover = async (req, res, next) => {
  try {
    const {
      patient,
      shift,
      priority,
      status,
      observations,
      pendingTasks,
      version
    } = req.body;

    // =========================================
    // VERSION REQUIRED
    // =========================================

    if (version === undefined || version === null) {
      return res.status(400).json({
        message:
          "Shift handover version is required for update"
      });
    }

    // =========================================
    // FIND HANDOVER
    // =========================================

    const handover =
      await ShiftHandover.findById(req.params.id);

    if (!handover) {
      return res.status(404).json({
        message: "Shift handover not found"
      });
    }

    // =========================================
    // OPTIMISTIC CONCURRENCY CHECK
    // =========================================

    if (Number(version) !== handover.__v) {

      let updaterName = "Another user";
      let updaterRole = "";

      if (handover.lastUpdatedBy) {

        const lastUpdater =
          await User.findById(
            handover.lastUpdatedBy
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
          `${updaterName} (${roleLabel}) updated this shift handover while you were editing. Please refresh the handover data before making your changes.`,
        conflict: true,
        currentVersion: handover.__v
      });
    }

    // =========================================
    // VALIDATE PATIENT IF CHANGED
    // =========================================

    if (patient) {

      const existingPatient =
        await Patient.findById(patient);

      if (!existingPatient) {
        return res.status(404).json({
          message: "Patient not found"
        });
      }

      handover.patient = patient;
    }

    // =========================================
    // UPDATE FIELDS
    // =========================================

    if (shift !== undefined) {
      handover.shift = shift.trim();
    }

    if (priority !== undefined) {
      handover.priority = priority;
    }

    if (status !== undefined) {
      handover.status = status;
    }

    if (observations !== undefined) {
      handover.observations =
        observations.trim();
    }

    if (Array.isArray(pendingTasks)) {
      handover.pendingTasks =
        pendingTasks
          .map((task) => String(task).trim())
          .filter(Boolean);
    }

    // =========================================
    // RECORD CURRENT USER
    // =========================================

    handover.lastUpdatedBy = req.user.userId;

    // =========================================
    // SAVE
    // =========================================

    await handover.save();

    // =========================================
    // POPULATE PATIENT
    // =========================================

    await handover.populate(
      "patient",
      "patientId name"
    );

    res.status(200).json(handover);

  } catch (error) {

    console.error(
      "Update handover error:",
      error
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message:
          Object.values(error.errors)
            .map((err) => err.message)
            .join(", ")
      });
    }

    next(error);
  }
};

// =========================================
// DELETE SHIFT HANDOVER
// =========================================

const deleteHandover = async (
  req,
  res,
  next
) => {
  try {

    const handover =
      await ShiftHandover.findByIdAndDelete(
        req.params.id
      );

    if (!handover) {
      return res.status(404).json({
        message:
          "Shift handover not found"
      });
    }

    res.status(200).json({
      message:
        "Shift handover deleted successfully"
    });

  } catch (error) {

    console.error(
      "Delete handover error:",
      error
    );

    next(error);
  }
};


module.exports = {
  getHandovers,
  getHandoverById,
  createHandover,
  updateHandover,
  deleteHandover
};