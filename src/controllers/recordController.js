const asyncHandler = require("../utils/asyncHandler");
const {
    createRecord,
    getRecords,
    updateRecord,
    deleteRecord,
} = require("../services/recordService");

const createFinancialRecord = asyncHandler(async (req, res) => {
    const record = await createRecord(req.body, req.user._id);

    res.status(201).json({
        success: true,
        message: "Record created successfully",
        data: record,
    });
});

const listFinancialRecords = asyncHandler(async (req, res) => {
    const result = await getRecords(req.query);

    res.status(200).json({
        success: true,
        message: "Records retrieved successfully",
        data: result.records,
        pagination: result.pagination,
    });
});

const modifyFinancialRecord = asyncHandler(async (req, res) => {
    const record = await updateRecord(req.params.id, req.body);

    res.status(200).json({
        success: true,
        message: "Record updated successfully",
        data: record,
    });
});

const removeFinancialRecord = asyncHandler(async (req, res) => {
    await deleteRecord(req.params.id);

    res.status(200).json({
        success: true,
        message: "Record deleted successfully",
    });
});

module.exports = {
    createFinancialRecord,
    listFinancialRecords,
    modifyFinancialRecord,
    removeFinancialRecord,
};
