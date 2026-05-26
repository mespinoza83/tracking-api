import Redis from "ioredis";

export const redis = process.env.REDIS_URL
    ? new Redis(process.env.REDIS_URL, {
        connectTimeout: 1000,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 1,
        retryStrategy: () => null
    })
    : new Redis({
        host: process.env.REDIS_HOST || "redis",
        port: Number(process.env.REDIS_PORT) || 6379,
        connectTimeout: 1000,
        enableOfflineQueue: false,
        maxRetriesPerRequest: 1,
        retryStrategy: () => null
    });

redis.on("error", error => {
    console.warn("Redis connection error:", error.message);
});
