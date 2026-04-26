// src/providers/provider.interface.ts

export interface AIProvider {
    stream(messages: any[], res: any): Promise<void>;
    complete(messages: any[]): Promise<string>;
}