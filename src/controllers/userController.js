const asyncHandler = require("../utils/asyncHandler");
const {
    createUser,
    getUsers,
    updateUserRole,
    updateUserStatus,
} = require("../services/userService");

const listUsers = asyncHandler(async (req, res) => {
    const users = await getUsers();

    res.status(200).json({
        success: true,
        message: "Users retrieved successfully",
        data: users,
    });
});

const createUserByAdmin = asyncHandler(async (req, res) => {
    const user = await createUser(req.body);

    res.status(201).json({
        success: true,
        message: "User created successfully",
        data: user,
    });
});

const changeUserRole = asyncHandler(async (req, res) => {
    const user = await updateUserRole(req.params.id, req.body.role);

    res.status(200).json({
        success: true,
        message: "User role updated successfully",
        data: user,
    });
});

const changeUserStatus = asyncHandler(async (req, res) => {
    const user = await updateUserStatus(req.params.id, req.body.status);

    res.status(200).json({
        success: true,
        message: "User status updated successfully",
        data: user,
    });
});

module.exports = {
    listUsers,
    createUserByAdmin,
    changeUserRole,
    changeUserStatus,
};
