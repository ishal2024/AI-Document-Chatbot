import { Readable } from "stream";
import cloudinary from "../../Config/cloudinary.config.js";

export const uploadDocument = async (file) => {
    try {
        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF"
            });
        }

        const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    folder: "ai_chatbot_documents",
                    resource_type: "raw",
                    use_filename: true,
                    unique_filename: true
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );

            Readable.from(file.buffer).pipe(uploadStream);
        });

        
           return  {success: true,
            message: "Document uploaded successfully",
            file: {
                name: file.originalname,
                public_id: result.public_id,
                url: result.secure_url,
                format: result.format
            }
           }

    } catch (error) {
        return {
            success: false,
            message: error.message
        }
    }
};