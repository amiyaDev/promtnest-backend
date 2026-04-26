// src/providers/provider.factory.ts
//
// Model string format: "<provider>/<model-name>"
//   groq/llama3-8b-8192
//   groq/mixtral-8x7b-32768
//   gemini/gemini-1.5-flash
//   gemini/gemini-1.5-pro
//   hf/HuggingFaceH4/zephyr-7b-beta
//   openai/gpt-4o-mini
//
// Fallback: any unknown model string defaults to OpenAI.

import { AIProvider } from "./provider.interface";
import { OpenAIProvider } from "./openai.provider";
import { GroqProvider } from "./groq.provider";
import { GeminiProvider } from "./gemini.provider";
import { HuggingFaceProvider } from "./huggingface.provider";

export function getProvider(modelString: string): AIProvider {
    if (!modelString) return new OpenAIProvider("gpt-4o-mini");

    const [prefix, ...rest] = modelString.split("/");
    const modelName = rest.join("/"); // handle HF paths like "org/repo"

    switch (prefix.toLowerCase()) {
        case "groq":
            return new GroqProvider(modelName || "llama3-8b-8192");

        case "gemini":
            return new GeminiProvider(modelName || "gemini-1.5-flash");

        case "hf":
        case "huggingface":
            return new HuggingFaceProvider(modelName || "HuggingFaceH4/zephyr-7b-beta");

        case "openai":
        default:
            return new OpenAIProvider(modelName || "gpt-4o-mini");
    }
}

// ─── Convenience helpers for listing available models ────────────────────────

export const AVAILABLE_MODELS = [
    // Groq (fast inference)
    { provider: "groq", id: "groq/llama3-8b-8192",       label: "Llama 3 8B (Groq)"      },
    { provider: "groq", id: "groq/llama3-70b-8192",      label: "Llama 3 70B (Groq)"     },
    { provider: "groq", id: "groq/mixtral-8x7b-32768",   label: "Mixtral 8x7B (Groq)"    },
    { provider: "groq", id: "groq/gemma2-9b-it",         label: "Gemma 2 9B (Groq)"      },

    // Google Gemini
    { provider: "gemini", id: "gemini/gemini-1.5-flash",  label: "Gemini 1.5 Flash"       },
    { provider: "gemini", id: "gemini/gemini-1.5-pro",    label: "Gemini 1.5 Pro"         },
    { provider: "gemini", id: "gemini/gemini-2.0-flash",  label: "Gemini 2.0 Flash"       },

    // HuggingFace
    { provider: "hf", id: "hf/HuggingFaceH4/zephyr-7b-beta", label: "Zephyr 7B (HF)"    },
    { provider: "hf", id: "hf/mistralai/Mistral-7B-Instruct-v0.3", label: "Mistral 7B (HF)" },

    // OpenAI
    { provider: "openai", id: "openai/gpt-4o-mini",      label: "GPT-4o Mini"            },
    { provider: "openai", id: "openai/gpt-4o",           label: "GPT-4o"                 },
] as const;
