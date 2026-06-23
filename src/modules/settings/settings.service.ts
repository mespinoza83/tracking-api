import { UpdateSettingsDTO } from "./settings.schema";
import { SettingsRepository } from "./settings.repository";

const repository = new SettingsRepository();

export class SettingsService {
    async find() {
        const settings = await repository.find();

        if (settings) {
            return settings;
        }

        return repository.upsert({});
    }

    async update(data: UpdateSettingsDTO) {
        return repository.upsert({
            ...data,
            ...(data.currency && { currency: data.currency.toUpperCase() }),
            ...(data.email === "" && { email: null }),
            ...(data.phone === "" && { phone: null }),
            ...(data.address === "" && { address: null })
        });
    }
}
