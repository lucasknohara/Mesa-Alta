import express from "express";
import cors from "cors";

import usuarioRouter from "./routers/usuarioRouter.js";
import restauranteRouter from "./routers/restauranteRouter.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", usuarioRouter);
app.use("/api", restauranteRouter);

app.get("/api/teste", (_req, res) => {
    res.status(200).json({
        status: "200",
        message: "Restaurante API está funcionando!"
    });
});

export default app;