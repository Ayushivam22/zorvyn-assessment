const express = require("express");

const { authenticate, authorizeRoles } = require("../middleware/auth");
const validateRequest = require("../middleware/validateRequest");
const {
    createRecordValidator,
    updateRecordValidator,
    recordIdValidator,
    recordListValidator,
} = require("../middleware/validators");
const {
    createFinancialRecord,
    listFinancialRecords,
    modifyFinancialRecord,
    removeFinancialRecord,
} = require("../controllers/recordController");

const router = express.Router();

router.use(authenticate);

router.get(
    "/",
    authorizeRoles("analyst", "admin"),
    recordListValidator,
    validateRequest,
    listFinancialRecords,
);
router.post(
    "/",
    authorizeRoles("admin"),
    createRecordValidator,
    validateRequest,
    createFinancialRecord,
);
router.patch(
    "/:id",
    authorizeRoles("admin"),
    updateRecordValidator,
    validateRequest,
    modifyFinancialRecord,
);
router.delete(
    "/:id",
    authorizeRoles("admin"),
    recordIdValidator,
    validateRequest,
    removeFinancialRecord,
);

module.exports = router;
