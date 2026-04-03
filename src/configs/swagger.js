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
            ErrorResponse: {
                type: "object",
                properties: {
                    success: { type: "boolean", example: false },
                    message: { type: "string" },
                    error: { type: "string" },
                },
            },
        },
        responses: {
            UnauthorizedError: {
                description:
                    "Authentication token is missing, invalid, or expired",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorResponse" },
                        examples: {
                            missingToken: {
                                value: {
                                    success: false,
                                    message: "Authentication token is required",
                                    error: "Authentication token is required",
                                },
                            },
                            invalidToken: {
                                value: {
                                    success: false,
                                    message: "Invalid or expired token",
                                    error: "Invalid or expired token",
                                },
                            },
                        },
                    },
                },
            },
            ForbiddenError: {
                description:
                    "The authenticated user does not have permission to perform this action",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorResponse" },
                        example: {
                            success: false,
                            message:
                                "You do not have permission to perform this action",
                            error: "You do not have permission to perform this action",
                        },
                    },
                },
            },
            ValidationError: {
                description:
                    "Validation failed for the request payload or parameters",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorResponse" },
                        example: {
                            success: false,
                            message: "Validation failed",
                            error: "Valid email is required",
                        },
                    },
                },
            },
            ConflictError: {
                description:
                    "A resource with the same unique value already exists",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorResponse" },
                        example: {
                            success: false,
                            message: "Duplicate resource",
                            error: "A record with the same unique value already exists",
                        },
                    },
                },
            },
            NotFoundError: {
                description: "Requested resource was not found",
                content: {
                    "application/json": {
                        schema: { $ref: "#/components/schemas/ErrorResponse" },
                        example: {
                            success: false,
                            message: "Resource not found",
                            error: "Requested record does not exist",
                        },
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
                responses: {
                    201: { description: "User created" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    409: { $ref: "#/components/responses/ConflictError" },
                },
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
                responses: {
                    200: { description: "Authenticated" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                },
            },
        },
        "/api/users": {
            get: {
                tags: ["Users"],
                summary: "List users",
                responses: {
                    200: { description: "Users returned" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                },
            },
            post: {
                tags: ["Users"],
                summary: "Create user as admin",
                security: [{ bearerAuth: [] }],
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
                responses: {
                    201: { description: "User created" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                    409: { $ref: "#/components/responses/ConflictError" },
                },
            },
        },
        "/api/users/{id}/role": {
            patch: {
                tags: ["Users"],
                summary: "Update user role",
                security: [{ bearerAuth: [] }],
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
                responses: {
                    200: { description: "Role updated" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                    404: { $ref: "#/components/responses/NotFoundError" },
                },
            },
        },
        "/api/users/{id}/status": {
            patch: {
                tags: ["Users"],
                summary: "Activate or deactivate user",
                security: [{ bearerAuth: [] }],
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
                responses: {
                    200: { description: "Status updated" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                    404: { $ref: "#/components/responses/NotFoundError" },
                },
            },
        },
        "/api/records": {
            get: {
                tags: ["Records"],
                summary: "Get financial records",
                security: [{ bearerAuth: [] }],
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
                responses: {
                    200: { description: "Records returned" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                },
            },
            post: {
                tags: ["Records"],
                summary: "Create record",
                security: [{ bearerAuth: [] }],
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
                responses: {
                    201: { description: "Record created" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                },
            },
        },
        "/api/records/{id}": {
            patch: {
                tags: ["Records"],
                summary: "Update record",
                security: [{ bearerAuth: [] }],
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
                responses: {
                    200: { description: "Record updated" },
                    400: { $ref: "#/components/responses/ValidationError" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                    404: { $ref: "#/components/responses/NotFoundError" },
                },
            },
            delete: {
                tags: ["Records"],
                summary: "Soft delete record",
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: "id",
                        in: "path",
                        required: true,
                        schema: { type: "string" },
                    },
                ],
                responses: {
                    200: { description: "Record deleted" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                    404: { $ref: "#/components/responses/NotFoundError" },
                },
            },
        },
        "/api/dashboard": {
            get: {
                tags: ["Dashboard"],
                summary: "Get dashboard summary",
                security: [{ bearerAuth: [] }],
                responses: {
                    200: { description: "Dashboard summary returned" },
                    401: { $ref: "#/components/responses/UnauthorizedError" },
                    403: { $ref: "#/components/responses/ForbiddenError" },
                },
            },
        },
    },
};

module.exports = swaggerJsdoc({
    definition: swaggerDefinition,
    apis: [],
});
