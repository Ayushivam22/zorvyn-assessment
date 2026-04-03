const prisma = require("../configs/prisma");

const mapRecentRecord = (record) => ({
    _id: record.id,
    amount: record.amount,
    type: record.type,
    category: record.category,
    date: record.date,
    notes: record.notes,
    createdBy: {
        _id: record.createdBy.id,
        name: record.createdBy.name,
        email: record.createdBy.email,
        role: record.createdBy.role,
    },
    isDeleted: record.isDeleted,
    deletedAt: record.deletedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
});

const getDashboardSummary = async () => {
    const [
        incomeSummary,
        expenseSummary,
        categoryWiseTotals,
        monthlyTrendsRaw,
        recentTransactionsRaw,
    ] = await Promise.all([
        prisma.record.aggregate({
            where: { isDeleted: false, type: "income" },
            _sum: { amount: true },
        }),
        prisma.record.aggregate({
            where: { isDeleted: false, type: "expense" },
            _sum: { amount: true },
        }),
        prisma.record.groupBy({
            by: ["category", "type"],
            where: { isDeleted: false },
            _sum: { amount: true },
            orderBy: { category: "asc" },
        }),
        prisma.$queryRaw`
            SELECT
                EXTRACT(YEAR FROM "date")::int AS year,
                EXTRACT(MONTH FROM "date")::int AS month,
                "type",
                SUM("amount")::double precision AS total
            FROM "Record"
            WHERE "isDeleted" = false
            GROUP BY EXTRACT(YEAR FROM "date"), EXTRACT(MONTH FROM "date"), "type"
            ORDER BY year ASC, month ASC
        `,
        prisma.record.findMany({
            where: { isDeleted: false },
            include: {
                createdBy: {
                    select: { id: true, name: true, email: true, role: true },
                },
            },
            orderBy: [{ date: "desc" }, { createdAt: "desc" }],
            take: 5,
        }),
    ]);

    const totalIncome = incomeSummary._sum.amount || 0;
    const totalExpenses = expenseSummary._sum.amount || 0;

    return {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        categoryWiseTotals: categoryWiseTotals.map((item) => ({
            category: item.category,
            type: item.type,
            total: item._sum.amount || 0,
        })),
        monthlyTrends: monthlyTrendsRaw,
        recentTransactions: recentTransactionsRaw.map(mapRecentRecord),
    };
};

module.exports = { getDashboardSummary };
