const asyncHandler = require("../utils/asyncHandler");
const { getDashboardSummary } = require("../services/dashboardService");

const getDashboard = asyncHandler(async (req, res) => {
    const data = await getDashboardSummary();

    res.status(200).json({
        success: true,
        message: "Dashboard summary retrieved successfully",
        data,
    });
});

module.exports = { getDashboard };
