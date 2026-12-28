import { Router } from "express";
import {
  createHoldHandler,
  getHoldHandler,
  releaseHoldHandler,
} from "./hold.controller.js";

export const holdRoutes = Router();

holdRoutes.post("/", createHoldHandler);
holdRoutes.get("/:id", getHoldHandler);
holdRoutes.delete("/:id", releaseHoldHandler);
