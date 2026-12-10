import { Router } from "express";
import { z } from "zod";
import { AppError } from "../../shared/errors/AppError";
import { receiveStatus, verifySignature } from "./webhooks.service";
const router = Router();
const schema = z.object({ id: z.string().trim().min(1).max(128), type: z.literal("package.status_changed"), data: z.object({ packageCode: z.string().trim().min(1).max(128), statusId: z.number().int().positive() }).strict() }).strict();
router.post("/package-status", async (req, res) => {
    if (!process.env.WEBHOOK_INBOUND_SECRET) throw new AppError("Webhook is not configured", 503);
    if (!Buffer.isBuffer(req.body) || !verifySignature(req.body, req.get("X-Webhook-Timestamp") || "", req.get("X-Webhook-Signature") || "")) throw new AppError("Invalid webhook signature", 401);
    let body: unknown;
    try { body = JSON.parse(req.body.toString("utf8")); } catch { throw new AppError("Invalid JSON", 400); }
    const event = schema.parse(body);
    return res.json({ success: true, ...(await receiveStatus(event.id, event.data.packageCode, event.data.statusId)) });
});
export default router;
