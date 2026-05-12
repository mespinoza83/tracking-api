import { Request, Response } from "express";
import { UsersService } from "./users.service";
import { createUserSchema, paginationSchema } from "./users.schema";

const service = new UsersService();

export class UsersController {
    /**
     * Method to create a new user
     * @param req
     * @param res
     * 
     */
    async create(req: Request, res: Response) {
        const body = createUserSchema.parse(req.body);
        const result = await service.create(body);
        res.status(201).json(result);
    }

    /**
     * Method to get all users with pagination
     * @param req
     * @param res
     */
    async findAll(req: Request, res: Response) {
        const query = paginationSchema.parse(req.query);
        const result = await service.findAll(query);
        return res.json(result);
    }

    /**
     * Method to get one user by id
     * @param req
     * @param res
     */
    async findById(req: Request, res: Response) {
        const result = await service.findById(Number(req.params.id));
        return res.json(result);
    }

}