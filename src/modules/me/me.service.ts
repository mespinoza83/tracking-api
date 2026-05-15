import { MeRepository } from "./me.repository";

const repository = new MeRepository();

export class MeService {
    async getMenu(userId: number) {
        return repository.getMenu(userId);
    }
}