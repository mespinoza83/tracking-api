import { createHmac, randomUUID, timingSafeEqual } from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../shared/errors/AppError";

export async function queueStatusChange(tx: Prisma.TransactionClient, pkg: {id: number; code: string; productStatusId: number}, previousStatusId: number, origin: string) {
    if (pkg.productStatusId === previousStatusId || !process.env.WEBHOOK_OUTBOUND_URL) return;
    const id = randomUUID();
    await tx.webhookDelivery.create({ data: { id, payload: { id, type: "package.status_changed", occurredAt: new Date().toISOString(), data: { packageId: pkg.id, packageCode: pkg.code, previousStatusId, statusId: pkg.productStatusId, origin } } } });
}
export function verifySignature(raw: Buffer, timestamp: string, signature: string) {
    const secret = process.env.WEBHOOK_INBOUND_SECRET;
    if (!secret || !/^\d{10}$/.test(timestamp) || !/^sha256=[a-f0-9]{64}$/i.test(signature) || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
    const expected = createHmac("sha256", secret).update(timestamp + ".").update(raw).digest();
    const actual = Buffer.from(signature.slice(7), "hex");
    return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function receiveStatus(eventId: string, packageCode: string, statusId: number) {
    return prisma.$transaction(async tx => {
        const receipt = await tx.webhookReceipt.createMany({ data: [{ eventId }], skipDuplicates: true });
        if (!receipt.count) return { duplicate: true };
        const rows = await tx.$queryRaw<Array<{id: number}>>`SELECT id FROM "Package" WHERE code = ${packageCode} AND "isActive" = true AND "deletedAt" IS NULL FOR UPDATE`;
        if (!rows.length) throw new AppError("Package not found", 404);
        const status = await tx.productStatus.findFirst({ where: { id: statusId, isActive: true, deletedAt: null } });
        if (!status) throw new AppError("Status not found or inactive", 400);
        const before = await tx.package.findUniqueOrThrow({ where: { id: rows[0].id } });
        const updated = await tx.package.update({ where: { id: before.id }, data: { productStatusId: statusId } });
        await queueStatusChange(tx, updated, before.productStatusId, "webhook");
        return { duplicate: false };
    });
}
let running = false;
async function processDeliveries() {
    const url = process.env.WEBHOOK_OUTBOUND_URL, secret = process.env.WEBHOOK_OUTBOUND_SECRET;
    if (running || !url || !secret) return;
    running = true;
    try {
        const items = await prisma.webhookDelivery.findMany({ where: { deliveredAt: null, nextAttempt: { lte: new Date() }, OR: [{ lockedUntil: null }, { lockedUntil: { lt: new Date() } }] }, orderBy: { createdAt: "asc" }, take: 20 });
        for (const item of items) {
            const now = new Date();
            const claim = await prisma.webhookDelivery.updateMany({ where: { id: item.id, deliveredAt: null, OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }] }, data: { lockedUntil: new Date(now.getTime() + 60000) } });
            if (!claim.count) continue;
            try {
                const body = JSON.stringify(item.payload), timestamp = String(Math.floor(Date.now() / 1000));
                const signature = createHmac("sha256", secret).update(timestamp + "." + body).digest("hex");
                const response = await fetch(url, { method: "POST", redirect: "error", signal: AbortSignal.timeout(10000), headers: { "Content-Type": "application/json", "X-Webhook-Timestamp": timestamp, "X-Webhook-Signature": "sha256=" + signature, "X-Webhook-Event-Id": item.id }, body });
                if (!response.ok) throw new Error("HTTP " + response.status);
                await prisma.webhookDelivery.update({ where: { id: item.id }, data: { deliveredAt: new Date(), lockedUntil: null, attempts: { increment: 1 }, lastError: null } });
            } catch (error) {
                const seconds = Math.min(900, 5 * 2 ** Math.min(item.attempts, 8));
                await prisma.webhookDelivery.update({ where: { id: item.id }, data: { lockedUntil: null, attempts: { increment: 1 }, nextAttempt: new Date(Date.now() + seconds * 1000), lastError: String(error instanceof Error ? error.message : error).slice(0, 500) } });
            }
        }
    } catch (error) { console.error("Webhook delivery worker failed:", error); }
    finally { running = false; }
}
export function startWebhookWorker() {
    if (!process.env.WEBHOOK_OUTBOUND_URL || !process.env.WEBHOOK_OUTBOUND_SECRET) return;
    void processDeliveries();
    setInterval(() => void processDeliveries(), 5000).unref();
}
