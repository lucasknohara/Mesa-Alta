import { Router } from "express";
import { cadastrarRestauranteController, listarRestaurantesPorUsuarioController } from "../controllers/restauranteController.js";
import { autenticarUsuario } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/restaurantes", autenticarUsuario, cadastrarRestauranteController);
router.get("/restaurantes", autenticarUsuario, listarRestaurantesPorUsuarioController);

export default router;