import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import { extractPdfText } from "./PdfServices/extractPdfText.js";

export async function extractDocumentText(file) {

    const { buffer, mimetype } = file;

    switch (mimetype) {

        // PDF
        case "application/pdf": {
           return await extractPdfText(buffer)
        }

        // TXT, Markdown, CSV, JSON
        case "text/plain":
        case "text/markdown":
        case "text/csv":
        case "application/json":
            return buffer.toString("utf-8");

        // DOCX
        case "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
            const result = await mammoth.extractRawText({
                buffer
            });

            return result.value;
        }

        default:
            throw new Error("Unsupported document format");
    }
}