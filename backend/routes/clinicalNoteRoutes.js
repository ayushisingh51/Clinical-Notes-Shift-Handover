const express = require("express");

const {
  getClinicalNotes,
  getClinicalNoteById,
  createClinicalNote,
  updateClinicalNote,
  deleteClinicalNote,
} = require("../controllers/clinicalNoteController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// =========================================
// GET ALL CLINICAL NOTES
// All authenticated users can view
// =========================================

router.get(
  "/",
  authMiddleware,
  allowRoles(
    "admin",
    "doctor",
    "staff",
    "viewer"
  ),
  getClinicalNotes
);


// =========================================
// GET ONE CLINICAL NOTE
// All authenticated users can view
// =========================================

router.get(
  "/:id",
  authMiddleware,
  allowRoles(
    "admin",
    "doctor",
    "staff",
    "viewer"
  ),
  getClinicalNoteById
);


// =========================================
// CREATE CLINICAL NOTE
// Admin + Doctor only
// =========================================

router.post(
  "/",
  authMiddleware,
  allowRoles(
    "admin",
    "doctor"
  ),
  createClinicalNote
);


// =========================================
// UPDATE CLINICAL NOTE
// Admin + Doctor only
// =========================================

router.put(
  "/:id",
  authMiddleware,
  allowRoles(
    "admin",
    "doctor"
  ),
  updateClinicalNote
);


// =========================================
// DELETE CLINICAL NOTE
// Admin only
// =========================================

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  deleteClinicalNote
);


module.exports = router;