import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";

// Routes
import chatRoutes from "./modules/chat/chat.routes";

// Utils
import { sendResponse } from "./utils/apiResponse";

const app = express();

/**
 * ================================
 * Global Middlewares
 * ================================
 */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());

/**
 * ================================
 * Health Check
 * ================================
 */

app.get("/status", (req: Request, res: Response) => {
    return sendResponse(res, {
        statusCode: 200,
        message: "Service is running",
        data: {
            service: "PromptNest API",
            status: "UP",
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * ================================
 * Welcome Route
 * ================================
 */

app.get("/", (req: Request, res: Response) => {
    return sendResponse(res, {
        statusCode: 200,
        message: "Welcome to PromptNest Backend API",
        data: {
            description:
                "AI-powered SaaS platform for multi-model chat (OpenAI, Gemini, OpenRouter)",
            version: "1.0.0",
        },
    });
});

/**
 * ================================
 * API Routes
 * ================================
 */

app.use("/api/v1/chat", chatRoutes);

/**
 * ================================
 * 404 Handler
 * ================================
 */

app.use((req: Request, res: Response) => {
    return sendResponse(res, {
        statusCode: 404,
        message: "Route not found",
        data: null,
    });
});

/**
 * ================================
 * Global Error Handler
 * ================================
 */

app.use(
    (err: any, req: Request, res: Response, next: NextFunction) => {
        console.error("🔥 ERROR:", err);

        return sendResponse(res, {
            statusCode: err.statusCode || 500,
            message: err.message || "Internal Server Error",
            data: null,
        });
    }
);

export default app;