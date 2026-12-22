import { COLLECTION_NAME, weaviateClient } from "../../Config/weaviate.config.js";


export async function deleteDocumentChunks(chatId) {
  try {

    // 1. Get collection
    const collection = weaviateClient.collections.use(COLLECTION_NAME);

    // 2. Delete objects matching chatId
    const response = await collection.data.deleteMany(
      collection.filter
        .byProperty("chatId")
        .equal(chatId.toString())
    );

    console.log("Weaviate deletion response:", response);

    return { success: true };

  } catch (error) {
    console.error("Weaviate deletion failed:", error);
    throw error;
  }
}
