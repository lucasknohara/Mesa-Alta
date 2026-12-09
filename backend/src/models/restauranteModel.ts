import type { PoolConnection } from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";

import type { PapelAssociacao, TipoRestaurante } from "../types/restaurante.js";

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