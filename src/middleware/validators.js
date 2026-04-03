const { body, param, query } = require("express-validator");

const registerValidator = [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters long"),
];

const loginValidator = [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
];

const userCreateValidator = [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters long"),
    body("role")
        .isIn(["viewer", "analyst", "admin"])
        .withMessage("Invalid role"),
];

const roleUpdateValidator = [
    param("id").isUUID().withMessage("Valid user id is required"),
    body("role")
        .isIn(["viewer", "analyst", "admin"])
        .withMessage("Invalid role"),
];

const statusUpdateValidator = [
    param("id").isUUID().withMessage("Valid user id is required"),
    body("status").isIn(["active", "inactive"]).withMessage("Invalid status"),
];

const recordIdValidator = [
    param("id").isUUID().withMessage("Valid record id is required"),
];

const createRecordValidator = [
    body("amount")
        .isFloat({ gt: 0 })
        .withMessage("Amount must be greater than 0"),
    body("type").isIn(["income", "expense"]).withMessage("Invalid record type"),
    body("category").trim().notEmpty().withMessage("Category is required"),
    body("date").optional().isISO8601().withMessage("Valid date is required"),
    body("notes").optional().isString().withMessage("Notes must be text"),
];

const updateRecordValidator = [
    ...recordIdValidator,
    body("amount")
        .optional()
        .isFloat({ gt: 0 })
        .withMessage("Amount must be greater than 0"),
    body("type")
        .optional()
        .isIn(["income", "expense"])
        .withMessage("Invalid record type"),
    body("category")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Category cannot be empty"),
    body("date").optional().isISO8601().withMessage("Valid date is required"),
    body("notes").optional().isString().withMessage("Notes must be text"),
];

const recordListValidator = [
    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Page must be at least 1"),
    query("limit")
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage("Limit must be between 1 and 100"),
    query("type")
        .optional()
        .isIn(["income", "expense"])
        .withMessage("Invalid record type"),
    query("dateFrom")
        .optional()
        .isISO8601()
        .withMessage("Valid dateFrom is required"),
    query("dateTo")
        .optional()
        .isISO8601()
        .withMessage("Valid dateTo is required"),
];

module.exports = {
    registerValidator,
    loginValidator,
    userCreateValidator,
    roleUpdateValidator,
    statusUpdateValidator,
    createRecordValidator,
    updateRecordValidator,
    recordIdValidator,
    recordListValidator,
};
