import mongoose from "mongoose";
import { weaviateClient, COLLECTION_NAME } from "../Config/weaviate.config.js";
import { generateResponse } from "../Services/generateResponse.service.js";
import Message from "../Models/message.model.js";
import Chat from "../Models/chat.model.js";
import { saveMessage } from "../Services/saveMessage.service.js";



export const generateResponseController = async (req, res) => {
    const MAX_TOKEN_LIMIT = 10000;
    try {
        const { chatId, inputText } = req.body;

        // 1. Validate required fields
        if (!chatId || !inputText) {
            return res.status(400).json({
                success: false,
                message: "chatId and inputText are required."
            });
        }



        // 2. Validate chatId
        if (!mongoose.Types.ObjectId.isValid(chatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid chatId."
            });
        }

        // 3. Validate inputText
        if (typeof inputText !== "string" || !inputText.trim()) {
            return res.status(400).json({
                success: false,
                message: "Input text must be a non-empty string."
            });
        }

        if (inputText.length > 5000) {
            return res.status(400).json({
                success: false,
                message: "Input text cannot exceed 5000 characters."
            });
        }

        // 4. Check chat existence
        const chat = await Chat.findById(chatId).select("_id");

        if (!chat) {
            return res.status(404).json({
                success: false,
                message: "Chat not found."
            });
        }

        if (chat.totalTokenUsage >= MAX_TOKEN_LIMIT) {
            return res.status(429).json({
                success: false,
                code: "TOKEN_LIMIT_EXCEEDED",
                message: "You have reached your daily token limit."
            });
        }

        // 5. Fetch complete conversation history
        const previousMessages = await Message.find({ chatId })
            .select("role content")
            .sort({ createdAt: 1 })
            .lean();

        // 6. Convert history into Groq-compatible format
        const conversationHistory = previousMessages.map((message) => ({
            role: message.role,
            content: message.content
        }));


        // 8. Search relevant vectors in Weaviate
        const collection = weaviateClient.collections.get(COLLECTION_NAME);

        const searchResult = await collection.query.nearText(
            inputText,
            {
                targetVector: "text2vec_weaviate",

                filters: collection.filter
                    .byProperty("chatId")
                    .equal(chatId.toString()),

                limit: 4,

                returnProperties: ["content", "pageNumber"]
            }
        );

        // 9. Extract relevant context
        const results = searchResult.objects.map((obj) => {
            return obj.properties;
        });

        const context = searchResult.objects
            .map((obj) => {
                const { content, pageNumber } = obj.properties;

                return `[Page ${pageNumber}]\n${content}`;
            })
            .join("\n\n---\n\n");

        // 10. Generate AI response
        const aiResult = await generateResponse(
            inputText,
            context,
            conversationHistory
        );

        // 11. Save both user and assistant messages
        const savedMessage = await saveMessage(
            chatId,
            inputText,
            aiResult
        );

        // 12. Send response
        return res.status(200).json({
            success: true,
            message: "AI response generated successfully.",
            data: {
                aiResult,
                message: savedMessage
            }
        });

    } catch (error) {

        console.error("Generate response controller error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Something went wrong while generating AI response."
        });
    }
};

export const getAllMessages = async (req, res, next) => {
    try {
        const { chatId } = req.body;

        if (!chatId) {
            return res.status(400).json({
                success: false,
                message: "Chat ID is required"
            });
        }

        const messages = await Message.find({ chatId })
            .sort({ createdAt: 1 })

        return res.status(200).json({
            success: true,
            message: "Messages fetched successfully",
            totalMessages: messages.length,
            data: messages
        });

    } catch (error) {
        next(error);
    }
};

