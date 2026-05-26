import { Router } from "express";
import { criar } from "../controllers/acompanhaController";

const acompanhaRoutes = Router();

acompanhaRoutes.post("/", criar);

export { acompanhaRoutes };
