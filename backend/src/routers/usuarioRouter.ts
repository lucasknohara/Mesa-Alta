import { Router } from "express";
import { cadastrarUsuarioController, loginUsuarioController } from "../controllers/usuariosController.js";

const router = Router();

router.post("/usuarios/cadastro", cadastrarUsuarioController);
router.post("/usuarios/login", loginUsuarioController);

export default router;