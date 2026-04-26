// src/providers/openai.provider.ts

import OpenAI from "openai";
import { AIProvider } from "./provider.interface";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export class OpenAIProvider implements AIProvider {
    constructor(private readonly model: string = "gpt-4o-mini") {}

    async stream(messages: any[], res: any): Promise<void> {
        const stream = await openai.chat.completions.create({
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
        const response = await openai.chat.completions.create({
            model: this.model,
            messages,
            stream: false,
        });
        return response.choices[0]?.message?.content ?? "";
    }
}