import { pdfjs } from "react-pdf";
import { createWorker } from "tesseract.js";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
).toString();

export async function extractPdfText(file) {
    const arrayBuffer = await file.arrayBuffer();

    const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(arrayBuffer),
    });

    const pdf = await loadingTask.promise;

    let worker = null;

    const pages = [];

    try {
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);

            let canvas = null;

            try {
                // Extract native text
                const textContent = await page.getTextContent();

                const nativeText = textContent.items
                    .filter((item) => "str" in item)
                    .map((item) => item.str + (item.hasEOL ? "\n" : " "))
                    .join("")
                    .trim();

                // Check whether page contains images
                const operators = await page.getOperatorList();

                const imageOperators = new Set([
                    pdfjs.OPS.paintImageXObject,
                    pdfjs.OPS.paintInlineImageXObject,
                    pdfjs.OPS.paintImageXObjectRepeat,
                    pdfjs.OPS.paintInlineImageXObjectGroup,
                    pdfjs.OPS.paintImageMaskXObject,
                    pdfjs.OPS.paintImageMaskXObjectRepeat,
                ]);

                const hasImages = operators.fnArray.some(
                    (fn) => imageOperators.has(fn)
                );

                let imageText = "";

                if (hasImages || !nativeText) {
                    // Initialize worker only when required
                    if (!worker) {
                        worker = await createWorker("eng");
                    }

                    // Limit canvas size to control browser RAM usage
                    const baseViewport = page.getViewport({ scale: 1 });

                    const scale = Math.min(
                        2,
                        2200 / Math.max(baseViewport.width, baseViewport.height)
                    );

                    const viewport = page.getViewport({ scale });

                    canvas = document.createElement("canvas");

                    const context = canvas.getContext("2d");

                    if (!context) {
                        throw new Error("Unable to create canvas.");
                    }

                    canvas.width = Math.ceil(viewport.width);
                    canvas.height = Math.ceil(viewport.height);

                    // Render entire PDF page
                    await page.render({
                        canvasContext: context,
                        viewport,
                        background: "white",
                    }).promise;

                    // Perform OCR
                    const { data } = await worker.recognize(canvas);

                    const ocrText = data.text.trim();

                    // Remove OCR lines already present in native text
                    const normalizedNativeText = nativeText
                        .toLowerCase()
                        .replace(/\s+/g, " ");

                    imageText = ocrText
                        .split("\n")
                        .map((line) => line.trim())
                        .filter((line) => {
                            if (!line) return false;

                            const normalizedLine = line
                                .toLowerCase()
                                .replace(/\s+/g, " ");

                            return !normalizedNativeText.includes(normalizedLine);
                        })
                        .join("\n");
                }

                pages.push({
                    pageNumber: i,
                    nativeText,
                    imageText,
                    text: [nativeText, imageText]
                        .filter(Boolean)
                        .join("\n\n"),
                });

                console.log(`Page ${i}/${pdf.numPages} processed`);
            } finally {
                // Release canvas memory
                if (canvas) {
                    canvas.width = 0;
                    canvas.height = 0;
                }

                page.cleanup();
            }
        }

        return pages;
    } finally {
        try {
            await worker?.terminate();
        } finally {
            await loadingTask.destroy();
        }
    }
}