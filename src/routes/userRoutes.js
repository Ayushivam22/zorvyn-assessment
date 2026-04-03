const express = require("express");

const { authenticate, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");
const {
    userCreateValidator,
    roleUpdateValidator,
    statusUpdateValidator,
} = require("../middleware/validators");
const {
    listUsers,
    createUserByAdmin,
    changeUserRole,
    changeUserStatus,
} = require("../controllers/userController");

const router = express.Router();

router.use(authenticate, authorizeRoles("admin"));

router.get("/", listUsers);
router.post("/", userCreateValidator, validateRequest, createUserByAdmin);
router.patch("/:id/role", roleUpdateValidator, validateRequest, changeUserRole);
router.patch(
    "/:id/status",
    statusUpdateValidator,
    validateRequest,
    changeUserStatus,
);

module.exports = router;
