// src/providers/huggingface.provider.ts

import { HfInference } from "@huggingface/inference";
import { AIProvider } from "./provider.interface";

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

/**
 * Convert OpenAI-style messages to a single prompt string.
 * HuggingFace chat-completion models accept messages directly;
 * text-generation models need a formatted prompt string.
 */
function buildPrompt(messages: any[]): string {
    return messages
        .map((m) => {
            const label =
                m.role === "system"
                    ? "System"
                    : m.role === "assistant"
                    ? "Assistant"
                    : "User";
            return `${label}: ${m.content}`;
        })
        .join("\n") + "\nAssistant:";
}

export class HuggingFaceProvider implements AIProvider {
    constructor(private readonly model: string) {}

    async stream(messages: any[], res: any): Promise<void> {
        try {
            // Use chatCompletionStream when the model supports it
            const stream = hf.chatCompletionStream({
                model: this.model,
                messages: messages.map((m) => ({
                    role: m.role === "assistant" ? "assistant" : m.role === "system" ? "system" : "user",
                    content: m.content,
                })),
                max_tokens: 1024,
            });

            for await (const chunk of stream) {
                const token = chunk.choices[0]?.delta?.content ?? "";
                if (token) {
                    res.write(`data: ${JSON.stringify({ token })}\n\n`);
                }
            }
        } catch (err: any) {
            // Fallback: text-generation streaming (older models)
            if (err?.status === 422 || err?.message?.includes("not supported")) {
                const prompt = buildPrompt(messages);
                const stream = hf.textGenerationStream({
                    model: this.model,
                    inputs: prompt,
                    parameters: { max_new_tokens: 512, return_full_text: false },
                });
                for await (const chunk of stream) {
                    const token = chunk.token?.text ?? "";
                    if (token && token !== "</s>") {
                        res.write(`data: ${JSON.stringify({ token })}\n\n`);
                    }
                }
            } else {
                throw err;
            }
        }
    }

    async complete(messages: any[]): Promise<string> {
        const response = await hf.chatCompletion({
            model: this.model,
            messages: messages.map((m) => ({
                role: m.role === "assistant" ? "assistant" : m.role === "system" ? "system" : "user",
                content: m.content,
            })),
            max_tokens: 1024,
        });
        return response.choices[0]?.message?.content ?? "";
    }
}
