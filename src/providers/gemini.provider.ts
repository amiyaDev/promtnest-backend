// src/providers/gemini.provider.ts

import {
    GoogleGenerativeAI,
    Content,
    HarmCategory,
    HarmBlockThreshold,
} from "@google/generative-ai";
import { AIProvider } from "./provider.interface";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");

const SAFETY_SETTINGS = [
    { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
    { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE },
];

/**
 * Convert OpenAI-style messages to Gemini Content format.
 * Gemini uses "user" / "model" roles (not "assistant").
 * System messages are injected as the first user turn.
 */
function toGeminiHistory(messages: any[]): { history: Content[]; lastUserMessage: string } {
    const history: Content[] = [];
    let lastUserMessage = "";

    for (const msg of messages) {
        const role = msg.role === "assistant" ? "model" : "user";

        if (msg.role === "system") {
            // Prepend as a user instruction so Gemini can follow it
            history.push({ role: "user", parts: [{ text: `[System]: ${msg.content}` }] });
            history.push({ role: "model", parts: [{ text: "Understood." }] });
            continue;
        }

        // Buffer the very last message to pass as current prompt
        if (msg === messages[messages.length - 1] && role === "user") {
            lastUserMessage = msg.content;
        } else {
            history.push({ role, parts: [{ text: msg.content }] });
        }
    }

    return { history, lastUserMessage };
}

export class GeminiProvider implements AIProvider {
    constructor(private readonly model: string) {}

    async stream(messages: any[], res: any): Promise<void> {
        const geminiModel = genAI.getGenerativeModel({
            model: this.model,
            safetySettings: SAFETY_SETTINGS,
        });

        const { history, lastUserMessage } = toGeminiHistory(messages);

        const chat = geminiModel.startChat({ history });
        const result = await chat.sendMessageStream(lastUserMessage);

        for await (const chunk of result.stream) {
            const token = chunk.text();
            if (token) {
                res.write(`data: ${JSON.stringify({ token })}\n\n`);
            }
        }
    }

    async complete(messages: any[]): Promise<string> {
        const geminiModel = genAI.getGenerativeModel({
            model: this.model,
            safetySettings: SAFETY_SETTINGS,
        });

        const { history, lastUserMessage } = toGeminiHistory(messages);
        const chat = geminiModel.startChat({ history });
        const result = await chat.sendMessage(lastUserMessage);
        return result.response.text();
    }
}
