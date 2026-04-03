const prisma = require("../configs/prisma");
const AppError = require("../utils/AppError");

const mapUser = (user) => ({
    _id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
});

const mapRecord = (record) => ({
    _id: record.id,
    amount: record.amount,
    type: record.type,
    category: record.category,
    date: record.date,
    notes: record.notes,
    createdBy: record.createdBy ? mapUser(record.createdBy) : undefined,
    isDeleted: record.isDeleted,
    deletedAt: record.deletedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
});

const createRecord = async (payload, userId) => {
    const record = await prisma.record.create({
        data: {
            amount: Number(payload.amount),
            type: payload.type,
            category: payload.category,
            date: payload.date ? new Date(payload.date) : undefined,
            notes: payload.notes || "",
            createdById: userId,
        },
        include: {
            createdBy: {
                select: { id: true, name: true, email: true, role: true },
            },
        },
    });

    return mapRecord(record);
};

const getRecords = async (filters) => {
    const { page = 1, limit = 10, type, category, dateFrom, dateTo } = filters;

    const where = { isDeleted: false };

    if (type) {
        where.type = type;
    }

    if (category) {
        where.category = {
            contains: category,
            mode: "insensitive",
        };
    }

    if (dateFrom || dateTo) {
        where.date = {};

        if (dateFrom) {
            where.date.gte = new Date(dateFrom);
        }

        if (dateTo) {
            where.date.lte = new Date(dateTo);
        }
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [records, totalRecords] = await Promise.all([
        prisma.record.findMany({
            where,
            include: {
                createdBy: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
            orderBy: [{ date: "desc" }, { createdAt: "desc" }],
            skip,
            take: Number(limit),
        }),
        prisma.record.count({ where }),
    ]);

    return {
        records: records.map(mapRecord),
        pagination: {
            totalRecords,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(totalRecords / Number(limit)) || 1,
        },
    };
};

const updateRecord = async (recordId, payload) => {
    const existingRecord = await prisma.record.findFirst({
        where: { id: recordId, isDeleted: false },
    });

    if (!existingRecord) {
        throw new AppError("Record not found", 404);
    }

    const data = {};

    if (payload.amount !== undefined) {
        data.amount = Number(payload.amount);
    }

    if (payload.type !== undefined) {
        data.type = payload.type;
    }

    if (payload.category !== undefined) {
        data.category = payload.category;
    }

    if (payload.date !== undefined) {
        data.date = new Date(payload.date);
    }

    if (payload.notes !== undefined) {
        data.notes = payload.notes;
    }

    const record = await prisma.record.update({
        where: { id: recordId },
        data,
        include: {
            createdBy: {
                select: { id: true, name: true, email: true, role: true },
            },
        },
    });

    if (!record) {
        throw new AppError("Record not found", 404);
    }

    return mapRecord(record);
};

const deleteRecord = async (recordId) => {
    const existingRecord = await prisma.record.findFirst({
        where: { id: recordId, isDeleted: false },
    });

    if (!existingRecord) {
        throw new AppError("Record not found", 404);
    }

    const record = await prisma.record.update({
        where: { id: recordId },
        data: { isDeleted: true, deletedAt: new Date() },
    });

    if (!record) {
        throw new AppError("Record not found", 404);
    }

    return record;
};

module.exports = {
    createRecord,
    getRecords,
    updateRecord,
    deleteRecord,
};
