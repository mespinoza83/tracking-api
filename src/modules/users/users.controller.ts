import { Request, Response } from "express";
import { UsersService } from "./users.service";
import { createUserSchema, paginationSchema, updateUserSchema } from "./users.schema";

const service = new UsersService();

export class UsersController {
    /**
     * Method to create a new user
     * @param req
     * @param res
     */
    create = async (req: Request, res: Response) => {
        const body = createUserSchema.parse(req.body);
        const result = await service.create(body);
        res.status(201).json(result);
    }

    /**
     * Method to get all users with pagination
     * @param req
     * @param res
     */
    findAll = async (req: Request, res: Response) => {
        const query = paginationSchema.parse(req.query);
        const result = await service.findAll(query);
        return res.json(result);
    }

    /**
     * Method to get one user by id
     * @param req
     * @param res
     */
    findById = async (req: Request, res: Response) => {
        const result = await service.findById(Number(req.params.id));
        return res.json(result);
    }

    /*
     * update 
     */
    update = async (req: Request, res: Response) => {
        const body = updateUserSchema.parse(req.body);
        const result = await service.update(Number(req.params.id), body);

        return res.json(result);
    }

    /*
     * delete
     */
    delete = async (req: Request, res: Response) => {
        const result = await service.delete(Number(req.params.id));
        return res.json(result);
    }

}