
const Patient = require("../models/Patient");
const ClinicalNote = require("../models/ClinicalNote");
const ShiftHandover = require("../models/ShiftHandover");
const User = require("../models/User");

const getDashboardStats = async (req, res) => {
  try {
    // Role comes from the authenticated user, not the frontend dropdown.
    const role = req.user.role;

    const [
      totalPatients,
      totalClinicalNotes,
      totalHandovers,
      criticalPatients,
    ] = await Promise.all([
      Patient.countDocuments(),
      ClinicalNote.countDocuments(),
      ShiftHandover.countDocuments(),
      Patient.countDocuments({ status: "Critical" }),
    ]);

    const stats = {
      totalPatients,
      totalClinicalNotes,
      totalHandovers,
    };

    // Viewer Dashboard
    if (role === "viewer") {
      stats.criticalCases = criticalPatients;
    }

    // Staff Dashboard
    else if (role === "staff") {
      const [pendingTasks, urgentCases] = await Promise.all([
        ShiftHandover.aggregate([
          { $match: { status: { $ne: "Completed" } } },
          {
            $project: {
              taskCount: {
                $size: { $ifNull: ["$pendingTasks", []] },
              },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$taskCount" },
            },
          },
        ]),

        Patient.countDocuments({ status: "Critical" }),
      ]);

      stats.pendingTasks = pendingTasks[0]?.total || 0;
      stats.urgentCases = urgentCases;
    }

    // Doctor Dashboard
    else if (role === "doctor") {
      const [criticalCases, pendingHandovers] = await Promise.all([
        Patient.countDocuments({ status: "Critical" }),
        ShiftHandover.countDocuments({ status: "Pending" }),
      ]);

      stats.criticalPatients = criticalCases;
      stats.pendingHandovers = pendingHandovers;
    }

    // Admin Dashboard
    else if (role === "admin") {
      const totalUsers = await User.countDocuments({ isActive: true });

      stats.totalUsers = totalUsers;
    }

    else {
      return res.status(403).json({
        success: false,
        message: "Invalid dashboard role",
      });
    }

    return res.status(200).json({
      success: true,
      role,
      stats,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

module.exports = { getDashboardStats };
