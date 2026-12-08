import { Router } from "express";
import { cadastrarUsuarioController } from "../controllers/usuariosController.js";

const router = Router();

router.post("/usuarios/cadastro", cadastrarUsuarioController);

export default router;