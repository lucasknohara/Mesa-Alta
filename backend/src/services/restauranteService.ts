import pool from "../config/database.js";
import { AppError } from "../errors/AppError.js";

import { criarRestaurante, criarAssociacao, listarRestaurantesPorUsuario, buscarRestaurantePorId } from "../models/restauranteModel.js";
import type { CriarRestauranteDTO, ListaRestauranteDTO, RestauranteDTO, TipoRestaurante } from "../types/restaurante.js";

export async function cadastrarRestauranteService(idUsuario: number, dados: CriarRestauranteDTO): Promise<{id: number, nomeRestaurante: string, tipo: TipoRestaurante}> {
    const nome = dados.nomeRestaurante.trim();
    
    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        throw new AppError("Usuário inválido!", 400);
    }

    if (nome === "") {
        throw new AppError("Nome inválido!", 400);
    }

    if (dados.tipo !== "HAMBURGUERIA" && dados.tipo !== "LANCHONETE" && dados.tipo !== "MARMITARIA" && dados.tipo !== "PIZZARIA" && dados.tipo !== "RESTAURANTE") {
        throw new AppError("Tipo inválido!", 400);
    }

    const conn = await pool.getConnection();
    let transacaoIniciada = false;

    try {
        await conn.beginTransaction();
        transacaoIniciada = true;

        const idRestaurante = await criarRestaurante(nome, dados.tipo, conn);

        await criarAssociacao(idUsuario, idRestaurante, "DONO", conn);

        await conn.commit();
        transacaoIniciada = false;

        return {
            id: idRestaurante,
            nomeRestaurante: nome,
            tipo: dados.tipo
        };

    } catch (erro) {
        if (transacaoIniciada) {
            await conn.rollback();
        }

        throw erro;
    } finally {
        conn.release();
    };
};

export async function listarRestaurantesPorUsuarioService(idUsuario: number): Promise<ListaRestauranteDTO[]> {
    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        throw new AppError("Usuário inválido!", 400);
    }

    const restaurantes = await listarRestaurantesPorUsuario(idUsuario);

    return restaurantes.map(restaurante => ({
        id: restaurante.id,
        nomeRestaurante: restaurante.nome_restaurante,
        tipo: restaurante.tipo,
        criadoEm: restaurante.criado_em,
        papel: restaurante.papel
    }));
};

export async function buscarRestaurantePorIdService(idUsuario: number, idRestaurante: number): Promise<RestauranteDTO> {
    if (!Number.isSafeInteger(idRestaurante) || idRestaurante <= 0) {
        throw new AppError("Restaurante inválido!", 400);
    }

    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        throw new AppError("Usuário inválido!", 400);
    }

    const restaurante = await buscarRestaurantePorId(idUsuario, idRestaurante);

    if (restaurante === null) {
        throw new AppError("Restaurante não encontrado!", 404);
    }

    return {
        id: restaurante.id,
        nomeRestaurante: restaurante.nome_restaurante,
        tipo: restaurante.tipo,
        criadoEm: restaurante.criado_em,
        papel: restaurante.papel
    };
};