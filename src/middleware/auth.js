const jwt = require("jsonwebtoken");

const prisma = require("../configs/prisma");
const AppError = require("../utils/AppError");

const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return next(new AppError("Authentication token is required", 401));
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
            },
        });

        if (!user) {
            return next(new AppError("User not found", 401));
        }

        if (user.status !== "active") {
            return next(new AppError("User account is inactive", 403));
        }

        req.user = {
            ...user,
            _id: user.id,
        };
        next();
    } catch (error) {
        next(new AppError("Invalid or expired token", 401));
    }
};

const authorizeRoles =
    (...roles) =>
    (req, res, next) => {
        if (!req.user) {
            return next(new AppError("Authentication required", 401));
        }

        if (!roles.includes(req.user.role)) {
            return next(
                new AppError(
                    "You do not have permission to perform this action",
                    403,
                ),
            );
        }

        next();
    };

module.exports = { authenticate, authorizeRoles };
