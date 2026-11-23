const express = require("express");

const {
  getHandovers,
  getHandoverById,
  createHandover,
  updateHandover,
  deleteHandover,
} = require("../controllers/shiftHandoverController");

const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const router = express.Router();


// =========================================
// GET ALL HANDOVERS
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
  getHandovers
);


// =========================================
// GET ONE HANDOVER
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
  getHandoverById
);


// =========================================
// CREATE HANDOVER
// Admin + Doctor only
// =========================================

router.post(
  "/",
  authMiddleware,
  allowRoles(
    "admin",
    "doctor"
  ),
  createHandover
);


// =========================================
// UPDATE HANDOVER
// Admin + Doctor only
// =========================================

router.put(
  "/:id",
  authMiddleware,
  allowRoles(
    "admin",
    "doctor"
  ),
  updateHandover
);


// =========================================
// DELETE HANDOVER
// Admin only
// =========================================

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  deleteHandover
);


module.exports = router;