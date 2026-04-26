// src/modules/chat/chat.service.ts

import { ChatRepository } from "./chat.repository";
import { getProvider } from "../../providers/provider.factory";

const repo = new ChatRepository();

export class ChatService {

    /**
     * Stream a response from the selected AI provider.
     *
     * @param userId   - ID of the authenticated user
     * @param chatId   - ID of the existing chat session
     * @param message  - The user's new message
     * @param model    - Model string, e.g. "groq/llama3-8b-8192" or "gemini/gemini-1.5-flash"
     * @param res      - Express Response object (for SSE write)
     */
    async streamMessage({
        userId,
        chatId,
        message,
        model = "openai/gpt-4o-mini",
        res,
    }: {
        userId: string;
        chatId: string;
        message: string;
        model?: string;
        res: any;
    }) {
        // ✅ 1. Save the user's message to the DB
        await repo.addMessage({
            chatId,
            userId,
            role: "user",
            content: message,
        });

        // ✅ 2. Fetch recent message history for context (latest 20)
        const history = await repo.getMessage(chatId, 20);

        // History comes back newest-first; reverse so it's chronological
        const formattedMessages = history
            .reverse()
            .map((msg) => ({
                role: msg.role as "user" | "assistant" | "system",
                content: msg.content,
            }));

        // Append the current user message at the end
        formattedMessages.push({ role: "user", content: message });

        // ✅ 3. Select the right AI provider via the factory
        const provider = getProvider(model);

        // ✅ 4. Stream tokens to the frontend via SSE
        let fullResponse = "";

        // Wrap the provider.stream so we can capture the full response for saving
        const captureRes = {
            write: (chunk: string) => {
                res.write(chunk);
                // Extract token from SSE chunk to accumulate the full response
                try {
                    const jsonStr = chunk.replace(/^data: /, "").trim();
                    if (jsonStr && jsonStr !== "[DONE]") {
                        const parsed = JSON.parse(jsonStr);
                        if (parsed.token) fullResponse += parsed.token;
                    }
                } catch {
                    // ignore parse errors on non-JSON lines
                }
            },
        };

        await provider.stream(formattedMessages, captureRes);

        // ✅ 5. Persist the full AI response
        await repo.addMessage({
            chatId,
            role: "assistant",
            content: fullResponse,
            model,
        });

        // ✅ 6. Close the SSE stream
        res.write(`data: [DONE]\n\n`);
        res.end();
    }
}