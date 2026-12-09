import { Router } from "express";
import { cadastrarRestauranteController } from "../controllers/restauranteController.js";
import { autenticarUsuario } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/restaurantes", autenticarUsuario, cadastrarRestauranteController);

export default router;