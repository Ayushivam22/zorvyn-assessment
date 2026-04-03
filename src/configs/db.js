const prisma = require("./prisma");

const connectDB = async () => {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
        throw new Error("DATABASE_URL is not defined");
    }

    await prisma.$connect();
    return prisma;
};

module.exports = connectDB;
