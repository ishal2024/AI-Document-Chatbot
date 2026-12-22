import crypto from "node:crypto";

import { generateEmbeddings } from "../textEmbedding.service.js";
import { weaviateClient , COLLECTION_NAME } from "../../Config/weaviate.config.js";

export async function storeDocumentChunks({chunks,chatId,userId,documentName}) {
  try {

    // 1. Generate embeddings
    const vectors = await generateEmbeddings(chunks);

    // 2. Get collection
    const collection = weaviateClient.collections.use(COLLECTION_NAME);

    // 3. Prepare Weaviate objects
    const objects = chunks.map((chunk, index) => ({
      id: crypto.randomUUID(),

      properties: {
        content: chunk,
        chatId: chatId.toString(),
        userId: userId.toString(),
        documentName,
        chunkIndex: index
      },

      // Pass your already generated embedding
      vectors: vectors[index]
    }));

    // 4. Batch insertion
    const batchSize = 64;

    for (let i = 0; i < objects.length; i += batchSize) {

      const batch = objects.slice(i, i + batchSize);

      const response = await collection.data.insertMany(batch);

      if (response.hasErrors) {
        throw new Error(
          `Weaviate insertion failed: ${JSON.stringify(response.errors)}`
        );
      }
    }

    return {
      success: true,
      totalChunks: objects.length
    };

  } catch (error) {

    console.log("Weaviate storage error:", error?.message);

    return {
      success: false,
      error
    };
  }
}