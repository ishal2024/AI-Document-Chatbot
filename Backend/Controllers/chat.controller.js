import Chat from "../Models/chat.model.js";
import { deleteDocument } from "../Services/Cloudinary/deleteDocument.service.js";
import { uploadDocument } from "../Services/Cloudinary/uploadDocument.service.js";
import { generateResponse } from "../Services/generateResponse.service.js";
import { extractDocumentText } from "../Services/documentParse.service.js"
import { deleteDocumentChunks } from "../Services/Weaviate/deleteDocumentChunks.service.js";
import { splitTextIntoChunks } from "../Services/textSplitter.service.js"
import { storeDocumentChunks } from "../Services/Weaviate/storeDocumentChunks.service.js";
import Message from "../Models/message.model.js";
import mongoose from "mongoose";
import { saveMessage } from "../Services/saveMessage.service.js";


export async function createChatController(req, res) {
  const session = await mongoose.startSession();

  let uploadedPublicId = null;
  let qdrantChatId = null;

  let transactionStarted = false;

  try {
    // STEP 1: Validate PDF
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required."
      });
    }

    // STEP 2: Extract PDF text

    const extractedPages = req.body?.pages
      ? JSON.parse(req.body.pages)
      : await extractDocumentText(req.file);

    if (!extractedPages.length) {
      return res.status(422).json({
        success: false,
        message: "The uploaded PDF contains no readable text."
      });
    }

    // STEP 3: Split text into chunks
    const chunks = [];

    for (const page of extractedPages) {
      const pageChunks = await splitTextIntoChunks(page.text);

      for (const content of pageChunks) {
        chunks.push({
          content,
          pageNumber: page.pageNumber,
        });
      }
    }

    if (!chunks?.length) {
      return res.status(422).json({
        success: false,
        message: "Unable to extract meaningful content from PDF."
      });
    }

    // STEP 4: Start MongoDB transaction
    session.startTransaction();
    transactionStarted = true;

    // STEP 5: Create Chat
    const [chat] = await Chat.create(
      [{
        userId: req.userId,
        documentName: req.file.originalname,
        title: req.file.originalname
      }],
      { session }
    );

    // STEP 6: Upload PDF to Cloudinary
    const uploadFileResult = await uploadDocument(req.file);

    if (!uploadFileResult?.success) {
      const error = new Error("Unable to upload PDF. Please try again.");
      error.statusCode = 502;
      throw error;

    }

    uploadedPublicId = uploadFileResult.file.public_id;

    // Update chat with Cloudinary details
    chat.documentUrl = uploadFileResult.file.url;
    chat.documentPublicId = uploadedPublicId;
    chat.documentFormat = uploadFileResult.file.format;

    await chat.save({ session });

    // STEP 7: Store chunks in Qdrant
    qdrantChatId = chat._id.toString();

    const result = await storeDocumentChunks({
      chunks,
      chatId: qdrantChatId,
      userId: req.userId,
      documentName: req.file.originalname
    });

    if (!result?.success) {
      const error = new Error("Unable to process PDF content. Please try again.");
      error.statusCode = 502;
      throw error;
    }

    // STEP 8: Generate summary
    const maxCharacters = 2000;
    const charactersPerChunk = Math.floor(maxCharacters / chunks.length);

    const context = chunks
      .map((chunk) => chunk.content.slice(0, charactersPerChunk))
      .join("\n\n");

    const aiResponse = await generateResponse(
      "Generate a short summary of this PDF.",
      context,
      []
    );

    if (!aiResponse) {
      const error = new Error("Unable to generate PDF summary. Please try again.");
      error.statusCode = 502;
      throw error;
    }

    // STEP 9: Save initial message

    // STEP 10: Commit transaction
    await session.commitTransaction();
    transactionStarted = false;

    const message = await saveMessage(
      chat._id,
      req.file.originalname,
      aiResponse,
    );

    return res.status(200).json({
      success: true,
      message: "Chat created successfully.",
      data: {
        chat,
        totalChunks: result.totalChunks,
        message
      }
    });

  } catch (error) {

    // MongoDB rollback
    if (transactionStarted && session.inTransaction()) {
      try {
        await session.abortTransaction();
      } catch (rollbackError) {
        console.error("MongoDB rollback failed:", rollbackError);
      }
    }

    // Cloudinary cleanup
    if (uploadedPublicId) {
      try {
        await deleteDocument(uploadedPublicId);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup failed:", cleanupError);
      }
    }

    // Qdrant cleanup
    if (qdrantChatId) {
      try {
        await deleteDocumentChunks(qdrantChatId);
      } catch (cleanupError) {
        console.error("Qdrant cleanup failed:", cleanupError);
      }
    }

    console.error(error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Something went wrong while creating your chat."
    });

  } finally {
    await session.endSession();
  }
}




export async function deleteChatController(req, res) {

  const session = await mongoose.startSession();
  let transactionStarted = false;

  try {

    const { chatId } = req.params;

    // STEP 1: Validate chatId
    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID."
      });
    }

    // STEP 2: Start transaction
    session.startTransaction();
    transactionStarted = true;

    // STEP 3: Find chat
    const chat = await Chat.findOne({
      _id: chatId,
      userId: req.userId
    }).session(session);

    if (!chat) {
      const error = new Error("Chat not found.");
      error.statusCode = 404;
      throw error;
    }

    // STEP 4: Delete all messages
    await Message.deleteMany(
      { chatId },
      { session }
    );

    // STEP 5: Delete chat
    await Chat.deleteOne(
      { _id: chatId },
      { session }
    );

    // STEP 6: Commit transaction
    await session.commitTransaction();
    transactionStarted = false;

    // STEP 7: Cloudinary cleanup (optional)
    if (chat.documentPublicId) {
      try {
        await deleteDocument(chat.documentPublicId);
      } catch (error) {
        console.error("Cloudinary cleanup failed:", error);
      }
    }

    // STEP 8: Qdrant cleanup (optional)
    try {
      await deleteDocumentChunks(chatId.toString());
    } catch (error) {
      console.error("Qdrant cleanup failed:", error);
    }

    // STEP 9: Success response
    return res.status(200).json({
      success: true,
      message: "Chat and all its messages deleted successfully."
    });

  } catch (error) {

    if (transactionStarted && session.inTransaction()) {
      try {
        await session.abortTransaction();
      } catch (rollbackError) {
        console.error("MongoDB rollback failed:", rollbackError);
      }
    }

    console.error("Delete chat error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Something went wrong while deleting chat."
    });

  } finally {
    await session.endSession();
  }
}


export const getChatDetailController = async (req, res) => {
  try {
    const { chatId } = req.params;

    // 1. Validate chatId
    if (!mongoose.Types.ObjectId.isValid(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chatId."
      });
    }

    console.log("Hello world")

    // 2. Fetch chat details
    const chat = await Chat.findOne({
      _id: chatId,
      userId: req.userId
    }).lean();

    console.log("User id ", req?.userId)
    console.log("Chat id ", chatId)

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found."
      });
    }

    // 3. Fetch all messages belonging to the chat
    const messages = await Message.find({ chatId })
      .sort({ createdAt: 1, _id: 1 })
      .lean();

    // 4. Send response
    return res.status(200).json({
      success: true,
      message: "Chat details fetched successfully.",
      data: {
        chat,
        messages
      }
    });

  } catch (error) {
    console.error("Get chat details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat details."
    });
  }
};

export async function renameChatController(req, res) {
  try {
    const { chatId, newName } = req.body || {};
    const userId = req.userId;

    // Validate chatId
    if (!chatId || !mongoose.isObjectIdOrHexString(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing chat ID.",
      });
    }

    // Validate newName
    if (typeof newName !== "string" || !newName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Chat name is required.",
      });
    }

    if (newName.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Chat name cannot exceed 100 characters.",
      });
    }

    // Find and rename chat
    const updatedChat = await Chat.findOneAndUpdate(
      {
        _id: chatId,
        userId: userId,
      },
      {
        $set: {
          title: newName.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedChat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Chat renamed successfully.",
      chat: updatedChat,
    });

  } catch (error) {
    console.error("Rename chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
}