const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal server error";

    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            error: Object.values(err.errors)
                .map((item) => item.message)
                .join(", "),
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate resource",
            error: "A record with the same unique value already exists",
        });
    }

    if (err.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "Duplicate resource",
            error: "A record with the same unique value already exists",
        });
    }

    if (err.code === "P2025") {
        return res.status(404).json({
            success: false,
            message: "Resource not found",
            error: "Requested record does not exist",
        });
    }

    return res.status(statusCode).json({
        success: false,
        message,
        error: err.isOperational ? err.message : "Internal server error",
    });
};

module.exports = { errorHandler };
