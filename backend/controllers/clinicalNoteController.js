const ClinicalNote = require("../models/ClinicalNote");
const Patient = require("../models/Patient");
const User = require("../models/User");

// =========================================
// GET ALL CLINICAL NOTES
// =========================================

const getClinicalNotes = async (req, res, next) => {
  try {
    const notes = await ClinicalNote.find()
      .populate("patient", "patientId name")
      .sort({ timestamp: -1 });

    res.status(200).json(notes);

  } catch (error) {
    console.error(
      "Get clinical notes error:",
      error
    );

    next(error);
  }
};


// =========================================
// GET CLINICAL NOTE BY ID
// =========================================

const getClinicalNoteById = async (
  req,
  res,
  next
) => {
  try {
    const note = await ClinicalNote.findById(
      req.params.id
    ).populate(
      "patient",
      "patientId name"
    );

    if (!note) {
      return res.status(404).json({
        message: "Clinical note not found"
      });
    }

    res.status(200).json(note);

  } catch (error) {
    console.error(
      "Get clinical note error:",
      error
    );

    next(error);
  }
};


// =========================================
// CREATE CLINICAL NOTE
// =========================================

const createClinicalNote = async (
  req,
  res,
  next
) => {
  try {

    const {
      patient,
      author,
      noteType,
      content
    } = req.body;


    // -------------------------------
    // Required fields
    // -------------------------------

    if (
      !patient ||
      !author ||
      !noteType ||
      !content
    ) {
      return res.status(400).json({
        message:
          "Patient, author, note type and content are required"
      });
    }


    // -------------------------------
    // Check patient exists
    // -------------------------------

    const existingPatient =
      await Patient.findById(patient);

    if (!existingPatient) {
      return res.status(404).json({
        message: "Patient not found"
      });
    }


    // -------------------------------
    // Create note
    // -------------------------------

    const note =
      await ClinicalNote.create({
        patient,
        author,
        noteType,
        content
      });


    // -------------------------------
    // Populate patient
    // -------------------------------

    const populatedNote =
      await note.populate(
        "patient",
        "patientId name"
      );


    res.status(201).json(
      populatedNote
    );

  } catch (error) {

    console.error(
      "Create clinical note error:",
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
// UPDATE CLINICAL NOTE
// =========================================

const updateClinicalNote = async (req, res, next) => {
  try {
    const {
      patient,
      author,
      noteType,
      content,
      version
    } = req.body;

    // =========================================
    // VERSION REQUIRED
    // =========================================

    if (version === undefined || version === null) {
      return res.status(400).json({
        message:
          "Clinical note version is required for update"
      });
    }

    // =========================================
    // FIND NOTE
    // =========================================

    const existingNote =
      await ClinicalNote.findById(req.params.id);

    if (!existingNote) {
      return res.status(404).json({
        message: "Clinical note not found"
      });
    }

    // =========================================
    // OPTIMISTIC CONCURRENCY CHECK
    // =========================================

    if (Number(version) !== existingNote.__v) {

      let updaterName = "Another user";
      let updaterRole = "";

      if (existingNote.lastUpdatedBy) {

        const lastUpdater =
          await User.findById(
            existingNote.lastUpdatedBy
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
          `${updaterName} (${roleLabel}) updated this clinical note while you were editing. Please refresh the note data before making your changes.`,
        conflict: true,
        currentVersion: existingNote.__v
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

      existingNote.patient = patient;
    }

    // =========================================
    // UPDATE FIELDS
    // =========================================

    if (author !== undefined) {
      existingNote.author = author;
    }

    if (noteType !== undefined) {
      existingNote.noteType = noteType;
    }

    if (content !== undefined) {
      existingNote.content = content;
    }

    // =========================================
    // RECORD CURRENT USER
    // =========================================

    existingNote.lastUpdatedBy = req.user.userId;

    // =========================================
    // SAVE
    // =========================================

    await existingNote.save();

    // =========================================
    // POPULATE PATIENT
    // =========================================

    await existingNote.populate(
      "patient",
      "patientId name"
    );

    res.status(200).json(existingNote);

  } catch (error) {

    console.error(
      "Update clinical note error:",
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
// DELETE CLINICAL NOTE
// =========================================

const deleteClinicalNote = async (
  req,
  res,
  next
) => {
  try {

    const note =
      await ClinicalNote.findByIdAndDelete(
        req.params.id
      );

    if (!note) {
      return res.status(404).json({
        message:
          "Clinical note not found"
      });
    }

    res.status(200).json({
      message:
        "Clinical note deleted successfully"
    });

  } catch (error) {

    console.error(
      "Delete clinical note error:",
      error
    );

    next(error);
  }
};


module.exports = {
  getClinicalNotes,
  getClinicalNoteById,
  createClinicalNote,
  updateClinicalNote,
  deleteClinicalNote
};