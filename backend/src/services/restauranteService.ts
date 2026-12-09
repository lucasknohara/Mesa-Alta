import pool from "../config/database.js";
import { AppError } from "../errors/AppError.js";

import { criarRestaurante, criarAssociacao, listarRestaurantesPorUsuario, buscarRestaurantePorId, atualizarRestaurante } from "../models/restauranteModel.js";
import type { AtualizarRestauranteDTO, CriarRestauranteDTO, ListaRestauranteDTO, RestauranteDTO, TipoRestaurante } from "../types/restaurante.js";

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

export async function atualizarRestauranteService(idUsuario: number, idRestaurante:number, dados: AtualizarRestauranteDTO): Promise<RestauranteDTO> {
    if (!Number.isSafeInteger(idRestaurante) || idRestaurante <= 0) {
        throw new AppError("Restaurante inválido!", 400);
    }

    if (!Number.isSafeInteger(idUsuario) || idUsuario <= 0) {
        throw new AppError("Usuário inválido!", 400);
    }

    const nome = dados.nomeRestaurante.trim();

    if (nome === "") {
        throw new AppError("Nome inválido!", 400);
    }

    if (dados.tipo !== "HAMBURGUERIA" && dados.tipo !== "LANCHONETE" && dados.tipo !== "MARMITARIA" && dados.tipo !== "PIZZARIA" && dados.tipo !== "RESTAURANTE") {
        throw new AppError("Tipo inválido!", 400);
    }

    const buscarExiste = await buscarRestaurantePorId(idUsuario, idRestaurante);

    if (buscarExiste === null) {
        throw new AppError("Restaurante não encontrado!", 404);
    }

    if (buscarExiste.papel !== "DONO") {
        throw new AppError("Usuário não autorizado!", 403)
    }

    await atualizarRestaurante(idUsuario, idRestaurante, nome, dados.tipo);

    const buscar = await buscarRestaurantePorId(idUsuario, idRestaurante);

    if (buscar === null) {
        throw new AppError("Restaurante não encontrado!", 404);
    }

    if (buscar.papel !== "DONO") {
        throw new AppError("Usuário não autorizado!", 403)
    }

    return {
        id: buscar.id,
        nomeRestaurante: buscar.nome_restaurante,
        tipo: buscar.tipo,
        criadoEm: buscar.criado_em,
        papel: buscar.papel
    };
};