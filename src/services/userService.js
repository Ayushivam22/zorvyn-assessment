const bcrypt = require("bcryptjs");

const prisma = require("../configs/prisma");
const AppError = require("../utils/AppError");

const sanitizeUser = (user) => ({
    _id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
});

const createUser = async (payload) => {
    const existingUser = await prisma.user.findFirst({
        where: {
            email: {
                equals: payload.email,
                mode: "insensitive",
            },
        },
    });

    if (existingUser) {
        throw new AppError("Email is already registered", 409);
    }

    const hashedPassword = await bcrypt.hash(payload.password, 10);
    const user = await prisma.user.create({
        data: {
            name: payload.name,
            email: payload.email,
            password: hashedPassword,
            role: payload.role,
            status: payload.status,
        },
    });

    return sanitizeUser(user);
};

const getUsers = async () => {
    const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
    });

    return users.map(sanitizeUser);
};

const updateUserRole = async (userId, role) => {
    const existingUser = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!existingUser) {
        throw new AppError("User not found", 404);
    }

    const user = await prisma.user.update({
        where: { id: userId },
        data: { role },
    });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return sanitizeUser(user);
};

const updateUserStatus = async (userId, status) => {
    const existingUser = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (!existingUser) {
        throw new AppError("User not found", 404);
    }

    const user = await prisma.user.update({
        where: { id: userId },
        data: { status },
    });

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return sanitizeUser(user);
};

module.exports = {
    createUser,
    getUsers,
    updateUserRole,
    updateUserStatus,
    sanitizeUser,
};
