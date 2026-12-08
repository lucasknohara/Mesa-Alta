import type { RowDataPacket } from "mysql2";
import type { ResultSetHeader } from "mysql2";
import pool from "../config/database.js";

interface UsuarioAutenticacaoRow extends RowDataPacket {
    id: number;
    nome_usuario: string;
    email: string;
    telefone: string;
    senha_hash: string;
};

export async function criarUsuario(nome: string, email: string, telefone: string, senhaHash: string): Promise<number> {
    const [resultado] = await pool.execute<ResultSetHeader>(`
        INSERT INTO usuarios (nome_usuario, email, telefone, senha_hash)
        VALUES (?, ?, ?, ?)
    `, [nome, email, telefone, senhaHash]);

    return resultado.insertId;
};

export async function buscarUsuarioPorEmail(email: string): Promise<UsuarioAutenticacaoRow | null> {
    const [resultado] = await pool.execute<UsuarioAutenticacaoRow[]>(`
        SELECT id, nome_usuario, email, telefone, senha_hash FROM usuarios
        WHERE email = ?
        LIMIT 1
    `, [email]);

    return resultado[0] ?? null;
};
