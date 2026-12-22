import mongoose from "mongoose";
import Message from "../Models/message.model.js";
import Chat from "../Models/chat.model.js";

export const saveMessage = async (chatId, inputText, aiResult) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // 1. Create both messages
        const messages = await Message.create(
            [
                {
                    chatId,
                    role: "user",
                    content: inputText,
                    inputTokens: aiResult.inputTokens,
                    outputTokens: aiResult.outputTokens,
                    totalTokens: aiResult.totalTokens
                },
                {
                    chatId,
                    role: "assistant",
                    content: aiResult.response,
                    inputTokens: aiResult.inputTokens,
                    outputTokens: aiResult.outputTokens,
                    totalTokens: aiResult.totalTokens
                }
            ],
            {
                session,
                ordered: true
            }
        );

        // 2. Update chat
        const updatedChat = await Chat.findByIdAndUpdate(
            chatId,
            {
                $inc: {
                    messageCount: 2,
                    totalTokenUsage: aiResult.totalTokens
                },
                $set: {
                    lastMessageAt: new Date()
                }
            },
            {
                new: true,
                session,
                runValidators: true
            }
        );

        if (!updatedChat) {
            const error = new Error("Chat not found. Unable to save messages.");
            error.statusCode = 404;
            throw error;
        }

        // 3. Commit transaction
        await session.commitTransaction();

        return { success: true, messages: messages };

    } catch (error) {

        // 4. Rollback transaction
        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        console.error("Save message failed:", error);

        const newError = new Error(
            error.message || "Failed to save chat messages."
        );

        newError.statusCode = error.statusCode || 500;

        throw newError;

    } finally {
        await session.endSession();
    }
};