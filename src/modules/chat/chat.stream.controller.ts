// src/modules/chat/chat.stream.controller.ts

import { Request, Response } from "express";
import { ChatService } from "./chat.service";

const service = new ChatService();

/**
 * POST /api/v1/chat/stream
 *
 * Body:
 *   userId  : string  (will be replaced by JWT middleware later)
 *   chatId  : string
 *   message : string
 *   model   : string  e.g. "groq/llama3-8b-8192" | "gemini/gemini-1.5-flash" | "hf/..." | "openai/gpt-4o-mini"
 */
export const streamMessage = async (req: Request, res: Response) => {
    try {
        const { userId, chatId, message, model } = req.body;

        if (!chatId || !message) {
            res.status(400).json({ error: "chatId and message are required" });
            return;
        }

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        // Allow CORS for SSE
        res.setHeader("X-Accel-Buffering", "no");

        await service.streamMessage({
            userId,
            chatId,
            message,
            model, // forwarded to factory
            res,
        });

    } catch (error: any) {
        console.error("❌ Stream error:", error);
        res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
        res.end();
    }
};