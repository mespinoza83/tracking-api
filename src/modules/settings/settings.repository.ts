import { prisma } from "../../config/prisma";

type SettingsData = {
    companyName?: string;
    taxRate?: number;
    currency?: string;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
};

export class SettingsRepository {
    find() {
        return prisma.systemSetting.findUnique({
            where: { id: 1 }
        });
    }

    upsert(data: SettingsData) {
        return prisma.systemSetting.upsert({
            where: { id: 1 },
            update: data,
            create: {
                id: 1,
                companyName: "Tracker Web",
                ...data
            }
        });
    }
}
