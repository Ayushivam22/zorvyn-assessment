const { validationResult } = require("express-validator");

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            error: errors
                .array()
                .map((item) => item.msg)
                .join(", "),
        });
    }

    next();
};

module.exports = validateRequest;
