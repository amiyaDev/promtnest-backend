// src/providers/groq.provider.ts

import Groq from "groq-sdk";
import { AIProvider } from "./provider.interface";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});

export class GroqProvider implements AIProvider {
    constructor(private readonly model: string) {}

    async stream(messages: any[], res: any): Promise<void> {
        const stream = await groq.chat.completions.create({
            model: this.model,
            messages,
            stream: true,
        });

        for await (const chunk of stream) {
            const token = chunk.choices[0]?.delta?.content ?? "";
            if (token) {
                res.write(`data: ${JSON.stringify({ token })}\n\n`);
            }
        }
    }

    async complete(messages: any[]): Promise<string> {
        const response = await groq.chat.completions.create({
            model: this.model,
            messages,
            stream: false,
        });
        return response.choices[0]?.message?.content ?? "";
    }
}
