import bcrypt from "bcrypt";
import { UsersRepository } from "./users.repository";
import { NotFoundError } from "../../shared/errors/NotFoundError";

const repository = new UsersRepository();

export class UsersService {
    async create(data: any){
        const hashedPassword = await bcrypt.hash(data.password, 10);
        return repository.create({ ...data, password: hashedPassword });
    }

    async findAll(query: any) {
        const page = query.page || 1;
        const limit = query.limit || 10;
        const skip = (page - 1) * limit;
        const result = await repository.findAll({ skip, take: limit, search: query.search });

        return {
            data: result.users,
            meta: {
                page,
                limit,
                total: result.total,
                totalPages: Math.ceil(result.total / limit)
            }
        };
    }

    async findById(id: number) {
        const user = await repository.findById(id);
        if (!user) throw new NotFoundError("User not found");
        return user;
    }
}

