const express = require("express");

const { authenticate, authorizeRoles } = require("../middleware/auth");
const { getDashboard } = require("../controllers/dashboardController");

const router = express.Router();

router.get(
    "/",
    authenticate,
    authorizeRoles("viewer", "analyst", "admin"),
    getDashboard,
);

module.exports = router;
