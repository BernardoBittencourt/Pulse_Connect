import { Router } from "express";
import * as ctrl from "../controllers/acompanhaController";

export const acompanhaRoutes = Router();

acompanhaRoutes.post("/", ctrl.criar);
