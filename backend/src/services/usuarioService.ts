import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError.js";

import { criarUsuario, buscarUsuarioPorEmail } from "../models/usuarioModel.js";
import type { CadastroUsuarioDTO, LoginUsuarioDTO } from "../types/usuario.js";

export async function cadastrarUsuarioService(dados: CadastroUsuarioDTO): Promise<{token: string, usuario: { id: number, nome: string, email: string, telefone: string }}> {
    const nome = dados.nome.trim();
    const email = dados.email.trim().toLowerCase();
    const telefone = dados.telefone.trim();

    if (nome === "") {
        throw new AppError("Nome inválido!", 400);
    }

    if (email === "") {
        throw new AppError("Email inválido!", 400);
    }    
    
    if (telefone === "" || telefone.length < 11) {
        throw new AppError("Telefone inválido!", 400);
    }

    if (dados.senha.trim() === "" || dados.senha.length < 8) {
        throw new AppError("Senha inválida!", 400);
    }

    const usuarioExistente = await buscarUsuarioPorEmail(email);

    if (usuarioExistente !== null) {
        throw new AppError("Email já cadastrado!", 409);
    }

    const senhaHash = await bcrypt.hash(dados.senha, 10);

    const usuarioId = await criarUsuario(nome, email, telefone, senhaHash);

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new AppError("Erro interno de configuração.", 500);
    }

    const token = jwt.sign(
        {
            sub: String(usuarioId)
        },
        jwtSecret,
        {
            expiresIn: "1h"
        }
    )

    return {
        token: token,
        usuario: {
            id: usuarioId,
            nome: nome,
            email: email,
            telefone: telefone
        }
    };
};

export async function loginUsuarioService(dados: LoginUsuarioDTO): Promise<{token: string, usuario: { id: number, nome: string, email: string, telefone: string }}> {
    const email = dados.email.trim().toLowerCase();

    if (email === "") {
        throw new AppError("Email ou senha inválidos!", 401);
    }

    if (dados.senha.trim() === "" || dados.senha.length < 8) {
        throw new AppError("Email ou senha inválidos!", 401);
    }

    const usuarioExistente = await buscarUsuarioPorEmail(email);
    
    if (usuarioExistente     === null) {
        throw new AppError("Email ou senha inválidos!", 401);
    }

    const verificaSenha = await bcrypt.compare(dados.senha, usuarioExistente.senha_hash);

    if (!verificaSenha) {
        throw new AppError("Email ou senha inválidos!", 401);
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        throw new AppError("Erro interno de configuração.", 500);
    }

    const token = jwt.sign(
        {
            sub: String(usuarioExistente.id)
        },
        jwtSecret,
        {
            expiresIn: "1h"
        }
    )

    return {
        token: token,
        usuario: {
            id: usuarioExistente.id,
            nome: usuarioExistente.nome_usuario,
            email: usuarioExistente.email,
            telefone: usuarioExistente.telefone
        }
    };
};