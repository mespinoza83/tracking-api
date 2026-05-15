import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Tracking API",
            version: "1.0.0",
            description: "API documentation for Tracking application"
        },
        servers: [
            {
                url: "http://localhost:3000/api"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        },
        security: [
            {
                bearerAuth: []
            }
        ]
    },
    apis: ["./src/docs/*.ts"]
};

export const swaggerSpec = swaggerJsdoc(options);