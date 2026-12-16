const PickupRequest = require("../models/PickupRequest");
const User = require("../models/User");

// GET - Resident dashboard
const getResidentDashboard = async (req, res, next) => {
  try {
    const residentId = req.user._id;

    const [
      totalPickups,
      pendingPickups,
      acceptedPickups,
      completedPickups,
      cancelledPickups,
      weightResult,
      resident,
    ] = await Promise.all([
      PickupRequest.countDocuments({
        residentId,
      }),

      PickupRequest.countDocuments({
        residentId,
        status: "Pending",
      }),

      PickupRequest.countDocuments({
        residentId,
        status: "Accepted",
      }),

      PickupRequest.countDocuments({
        residentId,
        status: "Completed",
      }),

      PickupRequest.countDocuments({
        residentId,
        status: "Cancelled",
      }),

      PickupRequest.aggregate([
        {
          $match: {
            residentId,
            status: "Completed",
          },
        },
        {
          $group: {
            _id: null,
            totalRecycledWeight: {
              $sum: "$actualWeight",
            },
            totalPointsEarned: {
              $sum: "$pointsAwarded",
            },
          },
        },
      ]),

      User.findById(residentId),
    ]);

    if (!resident) {
      res.status(404);
      throw new Error("Resident not found");
    }

    res.status(200).json({
      success: true,
      data: {
        totalPickups,
        pendingPickups,
        acceptedPickups,
        completedPickups,
        cancelledPickups,

        totalRecycledWeight: weightResult[0]?.totalRecycledWeight || 0,

        totalPointsEarned: weightResult[0]?.totalPointsEarned || 0,

        pointsBalance: resident.pointsBalance,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getResidentDashboard,
};
