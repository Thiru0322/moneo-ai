import { Queue, Worker } from "bullmq";
import IORedis from "ioredis";
import { env } from "../config/env.js";

export const redisConnection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });

export const insightQueue = new Queue("insights", { connection: redisConnection });
export const notificationQueue = new Queue("notifications", { connection: redisConnection });

export function createWorker(name: string, processor: ConstructorParameters<typeof Worker>[1]) {
  return new Worker(name, processor, { connection: redisConnection });
}
