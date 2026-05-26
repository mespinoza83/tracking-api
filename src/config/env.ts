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
    DATABASE_URL: requiredEnv("DATABASE_URL"),
    JWT_SECRET: requiredEnv("JWT_SECRET"),
    JWT_REFRESH_SECRET: requiredEnv("JWT_REFRESH_SECRET")
}
