import { PDFParse } from "pdf-parse";
import { createWorker } from "tesseract.js";
import english from "@tesseract.js-data/eng";

export async function extractPdfText(buffer) {
  const parser = new PDFParse({
    data: new Uint8Array(buffer),
  });

  let worker;

  try {
    const result = await parser.getText();
    const pages = [];

    for (const page of result.pages) {
      // Extract normal text
      const nativeText = page.text.trim();

      // Extract images from current page
      const images = await parser.getImage({
        partial: [page.num],
        imageThreshold: 0,
        imageBuffer: true,
        imageDataUrl: false,
      });

      const imageTexts = [];

      for (const image of images.pages[0]?.images ?? []) {
        // Create OCR worker only when an image exists
        if (!worker) {
          worker = await createWorker("eng", 1, {
            langPath: english.langPath,
            gzip: english.gzip,
            cacheMethod: "none",
          });
        }

        // Extract text from image
        const { data } = await worker.recognize(
          Buffer.from(image.data)
        );

        if (data.text.trim()) {
          imageTexts.push(data.text.trim());
        }
      }

      const imageText = imageTexts.join("\n\n");

      pages.push({
        pageNumber: page.num,
        nativeText,
        imageText,
        text: [nativeText, imageText]
          .filter(Boolean)
          .join("\n\n"),
      });
    }

    return pages;

  } finally {
    try {
      await worker?.terminate();
    } finally {
      await parser.destroy();
    }
  }
}