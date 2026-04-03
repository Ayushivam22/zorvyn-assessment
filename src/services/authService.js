const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const prisma = require("../configs/prisma");
const AppError = require("../utils/AppError");

const buildToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );
};

const registerUser = async ({ name, email, password, role }) => {
    const existingUser = await prisma.user.findFirst({
        where: {
            email: {
                equals: email,
                mode: "insensitive",
            },
        },
    });

    if (existingUser) {
        throw new AppError("Email is already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email,
            password: hashedPassword,
            role: role || "viewer",
        },
    });

    return {
        user,
        token: buildToken(user),
    };
};

const loginUser = async ({ email, password }) => {
    const user = await prisma.user.findFirst({
        where: {
            email: {
                equals: email,
                mode: "insensitive",
            },
        },
    });

    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }

    if (user.status !== "active") {
        throw new AppError("User account is inactive", 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401);
    }

    const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
    });

    return {
        user: updatedUser,
        token: buildToken(updatedUser),
    };
};

module.exports = { registerUser, loginUser, buildToken };
