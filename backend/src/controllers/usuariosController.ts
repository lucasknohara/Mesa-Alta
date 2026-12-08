import type { Request, Response } from "express";

import { cadastrarUsuarioService } from "../services/usuarioService.js";
import type { CadastroUsuarioDTO } from "../types/usuario.js";

export async function cadastrarUsuarioController(req: Request<{}, unknown, CadastroUsuarioDTO>, res: Response): Promise<void> {
   const resultado = await cadastrarUsuarioService(req.body);

    res.status(201).json(resultado);
};