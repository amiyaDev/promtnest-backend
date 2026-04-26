// src/modules/chat/chat.routes.ts

import express from "express";
import { streamMessage } from "./chat.stream.controller";
import { AVAILABLE_MODELS } from "../../providers/provider.factory";

const router = express.Router();

/**
 * GET /api/v1/chat/models
 * Returns a list of all available models across all providers.
 * The frontend can use this to populate a model-selector dropdown.
 */
router.get("/models", (_req, res) => {
    res.json({ models: AVAILABLE_MODELS });
});

/**
 * POST /api/v1/chat/stream
 * Body: { userId, chatId, message, model }
 */
router.post("/stream", streamMessage);

export default router;