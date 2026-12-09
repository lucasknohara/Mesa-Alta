import type { Request, Response } from "express";
import { AppError } from "../errors/AppError.js";

import { atualizarRestauranteService, buscarRestaurantePorIdService, cadastrarRestauranteService, listarRestaurantesPorUsuarioService } from "../services/restauranteService.js";
import type { CriarRestauranteDTO, ListaRestauranteDTO, RestauranteDTO } from "../types/restaurante.js";


export async function cadastrarRestauranteController(req: Request<{}, unknown, CriarRestauranteDTO>, res: Response): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const idUsuario = req.usuario.id;
    
    const resultado = await cadastrarRestauranteService(idUsuario, req.body);

    res.status(201).json(resultado);
};

export async function listarRestaurantesPorUsuarioController(req: Request, res: Response<ListaRestauranteDTO[]>): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const idUsuario = req.usuario.id;

    const resultado = await listarRestaurantesPorUsuarioService(idUsuario);

    res.status(200).json(resultado);
};

export async function buscarRestaurantePorIdController(req: Request, res: Response<RestauranteDTO>): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const idUsuario = req.usuario.id;
    const idRestaurante = Number(req.params.id);

    const resultado = await buscarRestaurantePorIdService(idUsuario, idRestaurante);

    res.status(200).json(resultado);
};

export async function atualizarRestauranteController(req: Request, res: Response<RestauranteDTO>): Promise<void> {
    if (!req.usuario) {
        throw new AppError("Usuário não autenticado!", 401);
    }

    const idUsuario = req.usuario.id;
    const idRestaurante = Number(req.params.id);

    const resultado = await atualizarRestauranteService(idUsuario, idRestaurante, req.body);

    res.status(200).json(resultado);
};