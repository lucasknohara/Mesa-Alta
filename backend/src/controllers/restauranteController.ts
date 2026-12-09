import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

import { cadastrarRestauranteService } from "../services/restauranteService.js";
import type { CriarRestauranteDTO } from "../types/restaurante.js";


export async function cadastrarRestauranteController(req: Request<{}, unknown, CriarRestauranteDTO>, res: Response): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const idUsuario = req.usuario.id;
    
    const resultado = await cadastrarRestauranteService(idUsuario, req.body);

    res.status(201).json(resultado);
};