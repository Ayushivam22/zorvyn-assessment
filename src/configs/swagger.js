const swaggerJsdoc = require("swagger-jsdoc");

const swaggerDefinition = {
    openapi: "3.0.0",
    info: {
        title: "Finance Dashboard API",
        version: "1.0.0",
        description:
            "Node.js + Express backend for finance dashboard management",
    },
    servers: [
        {
            url: "http://localhost:5000",
            description: "Local server",
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
            },
        },
        schemas: {
            User: {
                type: "object",
                properties: {
                    _id: { type: "string" },
                    name: { type: "string" },
                    email: { type: "string" },
                    role: {
                        type: "string",
                        enum: ["viewer", "analyst", "admin"],
                    },
                    status: { type: "string", enum: ["active", "inactive"] },
                },
            },
            Record: {
                type: "object",
                properties: {
                    _id: { type: "string" },
                    amount: { type: "number" },
                    type: { type: "string", enum: ["income", "expense"] },
                    category: { type: "string" },
                    date: { type: "string", format: "date-time" },
                    notes: { type: "string" },
                    createdBy: { type: "string" },
                    isDeleted: { type: "boolean" },
                },
            },
            DashboardSummary: {
                type: "object",
                properties: {
                    totalIncome: { type: "number" },
                    totalExpenses: { type: "number" },
                    netBalance: { type: "number" },
                    categoryWiseTotals: {
                        type: "array",
                        items: { type: "object" },
                    },
                    monthlyTrends: { type: "array", items: { type: "object" } },
                    recentTransactions: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Record" },
                    },
                },
            },
        },
    },
    security: [{ bearerAuth: [] }],
    paths: {
        "/api/auth/register": {
            post: {
                tags: ["Auth"],
                summary: "Register a user",
                security: [],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["name", "email", "password"],
                                properties: {
                                    name: { type: "string" },
                                    email: { type: "string" },
                                    password: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: { 201: { description: "User created" } },
            },
        },
        "/api/auth/login": {
            post: {
                tags: ["Auth"],
                summary: "Login and get JWT",
                security: [],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["email", "password"],
                                properties: {
                                    email: { type: "string" },
                                    password: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: { 200: { description: "Authenticated" } },
            },
        },
        "/api/users": {
            get: {
                tags: ["Users"],
                summary: "List users",
                responses: { 200: { description: "Users returned" } },
            },
            post: {
                tags: ["Users"],
                summary: "Create user as admin",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["name", "email", "password", "role"],
                                properties: {
                                    name: { type: "string" },
                                    email: { type: "string" },
                                    password: { type: "string" },
                                    role: {
                                        type: "string",
                                        enum: ["viewer", "analyst", "admin"],
                                    },
                                },
                            },
                        },
                    },
                },
                responses: { 201: { description: "User created" } },
            },
        },
        "/api/users/{id}/role": {
            patch: {
                tags: ["Users"],
                summary: "Update user role",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["role"],
                                properties: { role: { type: "string" } },
                            },
                        },
                    },
                },
                responses: { 200: { description: "Role updated" } },
            },
        },
        "/api/users/{id}/status": {
            patch: {
                tags: ["Users"],
                summary: "Activate or deactivate user",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["status"],
                                properties: { status: { type: "string" } },
                            },
                        },
                    },
                },
                responses: { 200: { description: "Status updated" } },
            },
        },
        "/api/records": {
            get: {
                tags: ["Records"],
                summary: "Get financial records",
                parameters: [
                    { name: "page", in: "query", schema: { type: "integer" } },
                    { name: "limit", in: "query", schema: { type: "integer" } },
                    { name: "type", in: "query", schema: { type: "string" } },
                    {
                        name: "category",
                        in: "query",
                        schema: { type: "string" },
                    },
                    {
                        name: "dateFrom",
                        in: "query",
                        schema: { type: "string", format: "date" },
                    },
                    {
                        name: "dateTo",
                        in: "query",
                        schema: { type: "string", format: "date" },
                    },
                ],
                responses: { 200: { description: "Records returned" } },
            },
            post: {
                tags: ["Records"],
                summary: "Create record",
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                type: "object",
                                required: ["amount", "type", "category"],
                                properties: {
                                    amount: { type: "number" },
                                    type: {
                                        type: "string",
                                        enum: ["income", "expense"],
                                    },
                                    category: { type: "string" },
                                    date: {
                                        type: "string",
                                        format: "date-time",
                                    },
                                    notes: { type: "string" },
                                },
                            },
                        },
                    },
                },
                responses: { 201: { description: "Record created" } },
            },
        },
        "/api/records/{id}": {
            patch: {
                tags: ["Records"],
                summary: "Update record",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: { type: "object" },
                        },
                    },
                },
                responses: { 200: { description: "Record updated" } },
            },
            delete: {
                tags: ["Records"],
                summary: "Soft delete record",
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                responses: { 200: { description: "Record deleted" } },
            },
        },
        "/api/dashboard": {
            get: {
                tags: ["Dashboard"],
                summary: "Get dashboard summary",
                responses: {
                    200: { description: "Dashboard summary returned" },
                },
            },
        },
    },
};

module.exports = swaggerJsdoc({
    definition: swaggerDefinition,
    apis: [],
});
