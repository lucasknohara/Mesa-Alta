import { Router } from "express";
import { atualizarRestauranteController, buscarRestaurantePorIdController, cadastrarRestauranteController, listarRestaurantesPorUsuarioController } from "../controllers/restauranteController.js";
import { autenticarUsuario } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/restaurantes", autenticarUsuario, cadastrarRestauranteController);
router.get("/restaurantes", autenticarUsuario, listarRestaurantesPorUsuarioController);
router.get("/restaurantes/:id", autenticarUsuario, buscarRestaurantePorIdController);
router.patch("/restaurante/:id", autenticarUsuario, atualizarRestauranteController);

export default router;