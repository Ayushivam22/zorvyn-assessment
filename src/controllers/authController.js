const asyncHandler = require("../utils/asyncHandler");
const { registerUser, loginUser } = require("../services/authService");
const { sanitizeUser } = require("../services/userService");

const register = asyncHandler(async (req, res) => {
    const { user, token } = await registerUser(req.body);

    res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
            user: sanitizeUser(user),
            token,
        },
    });
});

const login = asyncHandler(async (req, res) => {
    const { user, token } = await loginUser(req.body);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
            user: sanitizeUser(user),
            token,
        },
    });
});

module.exports = { register, login };
