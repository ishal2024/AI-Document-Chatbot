import dotenv from 'dotenv'
dotenv.config()
import weaviate from "@weaviate/node";

// Collection name
export const COLLECTION_NAME = "DocumentChunks";

// Connect to Weaviate Cloud
export const weaviateClient = await weaviate.connectToWeaviateCloud(
  process.env.WEAVIATE_URL,
  {
    authCredentials: new weaviate.ApiKey(
      process.env.WEAVIATE_API_KEY
    )
  }
);

console.log("Weaviate Connected Successfully");





