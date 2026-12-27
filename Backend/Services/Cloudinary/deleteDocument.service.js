import "dotenv/config";
import cloudinary from "../../Config/cloudinary.config.js";


export async function deleteDocument(publicId) {
  try {
    const result = await cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "raw",
        invalidate: true
      }
    );

    if (result.result !== "ok" && result.result !== "not found") {
      throw new Error("Cloudinary deletion failed.");
    }

    return { success: true };

  } catch (error) {
    console.error("Cloudinary deletion failed:", error);
    throw error;
  }
}
