import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export async function extractDocumentText(file) {

    const { buffer, mimetype } = file;

    switch (mimetype) {

        // PDF
        case "application/pdf": {
            const parser = new PDFParse({ data: buffer });

            try {
                const result = await parser.getText();
                return result.text;
            } finally {
                await parser.destroy();
            }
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