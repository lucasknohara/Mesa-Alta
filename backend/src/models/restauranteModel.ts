import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";
import type { RowDataPacket } from "mysql2";

import type { PapelAssociacao, TipoRestaurante } from "../types/restaurante.js";
import pool from "../config/database.js";

interface RestauranteUsuarioRow extends RowDataPacket {
    id: number;
    nome_restaurante: string;
    tipo: TipoRestaurante;
    criado_em: Date;
    papel: PapelAssociacao;
};

export async function criarRestaurante(nomeRestaurante: string, tipo: TipoRestaurante, conn: PoolConnection): Promise<number> {
    const [resultado] = await conn.execute<ResultSetHeader>(`
        INSERT INTO restaurantes (nome_restaurante, tipo)
        VALUES (?, ?)
    `, [nomeRestaurante, tipo]);

    return resultado.insertId;
};

export async function criarAssociacao(idUsuario: number, idRestaurante: number, papel: PapelAssociacao, conn: PoolConnection): Promise<void> {
    await conn.execute<ResultSetHeader>(`
        INSERT INTO restaurante_usuario (id_usuario, id_restaurante, papel)
        VALUES (?, ?, ?)        
    `, [idUsuario, idRestaurante, papel]);
};

export async function listarRestaurantesPorUsuario(idUsuario: number): Promise<RestauranteUsuarioRow[]> {
    const [resultado] = await pool.execute<RestauranteUsuarioRow[]>(`
        SELECT r.id, r.nome_restaurante, r.tipo, r.criado_em, ru.papel FROM restaurantes r
        INNER JOIN restaurante_usuario ru
            ON ru.id_restaurante = r.id
        WHERE ru.id_usuario = ?
        ORDER BY r.criado_em DESC
    `, [idUsuario]);

    return resultado;
};

export async function buscarRestaurantePorId(idUsuario: number, idRestaurante: number): Promise<RestauranteUsuarioRow | null> {
    const [resultado] = await pool.execute<RestauranteUsuarioRow[]>(`
        SELECT r.id, r.nome_restaurante, r.tipo, r.criado_em, ru.papel FROM restaurantes r
        INNER JOIN restaurante_usuario ru
            ON ru.id_restaurante = r.id
        WHERE ru.id_usuario = ? AND ru.id_restaurante = ?
        LIMIT 1
    `, [idUsuario, idRestaurante]);

    return resultado[0] ?? null;
};

export async function atualizarRestaurante(idUsuario: number, idRestaurante:number, nomeRestaurante: string, tipo: TipoRestaurante): Promise<RestauranteUsuarioRow[]> {
    const [resultado] = await pool.execute<RestauranteUsuarioRow[]>(`
        UPDATE restaurantes r
        INNER JOIN restaurante_usuario ru
            ON ru.id_restaurante = r.id
        SET r.nome_restaurante = ?, r.tipo = ?
        WHERE r.id = ? AND ru.id_usuario = ? AND ru.papel = 'DONO'
    `, [nomeRestaurante, tipo, idRestaurante, idUsuario]);

    return resultado;
};