import { Chat, Role } from "../../generated/prisma";
import { PaginatedResponse } from "../../types/apiResponse.types";

/**
 * Chat DTO
 */
export interface ChatResponse {
    id: string;
    userId: string;
    title: string;
    lastMessage?: string | null;
    defaultModel: string;
    isArchived: boolean;
    totalMessages: number;
    totalTokens: number;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Paginated Chat Response
 */
export type ChatListResponse = PaginatedResponse<ChatResponse>;

/**
 * Mapper
 */
export const mapChatToResponse = (chat: Chat): ChatResponse => ({
    id: chat.id,
    userId: chat.userId,
    title: chat.title,
    lastMessage: chat.lastMessage,
    defaultModel: chat.defaultModel,
    isArchived: chat.isArchived,
    totalMessages: chat.totalMessages,
    totalTokens: chat.totalTokens,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
});

/**
 * ================================
 * Message Types
 * ================================
 */

export type MessageRole = Role;

export interface AddMessageInput {
    chatId: string;
    userId?: string;
    role: MessageRole;
    content: string;
    model?: string;
}

export interface MessageResponse {
    id: string;
    chatId: string;
    userId?: string | null;
    role: MessageRole;
    content: string;
    model?: string | null;
    createdAt: Date;
}