import dotenv from "dotenv";

dotenv.config();

function requiredEnv(name: string) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`${name} is required`);
    }

    return value;
}

export const env = {
    PORT: process.env.PORT || 3000,
    DATABASE_URL: process.env.DATABASE_URL || "postgresql://postgres:1234@localhost:5432/mydb",
    JWT_SECRET: requiredEnv("JWT_SECRET"),
    JWT_REFRESH_SECRET: requiredEnv("JWT_REFRESH_SECRET")
}
