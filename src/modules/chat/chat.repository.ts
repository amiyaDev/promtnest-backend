import { Chat, Message } from "../../generated/prisma";
import { prisma } from "../../lib/prisma";
import { AddMessageInput } from "./chat.types";


export class ChatRepository {

    async craeteChat(userId: string, title: string): Promise<Chat> {
        return prisma.chat.create({
            data: {
                userId,
                title,
                defaultModel: "openai",
            }
        })
    }

    async addMessage(data: AddMessageInput): Promise<Message> {
        return prisma.message.create({
            data
        })
    }

    async getMessage(chatId: string, limit: number = 10): Promise<Message[]> {
        return prisma.message.findMany({
            where: {
                chatId: chatId
            },
            take: limit,
            orderBy: {
                createdAt: "desc"
            }
        })
    }

}