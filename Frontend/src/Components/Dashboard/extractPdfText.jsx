import { pdfjs } from "react-pdf";
import { createWorker, createScheduler } from "tesseract.js";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const WORKER_COUNT = 2;
const MAX_RESOLUTION = 1500;

// Image detection operators
const imageOperators = new Set([
  pdfjs.OPS.paintImageXObject,
  pdfjs.OPS.paintInlineImageXObject,
  pdfjs.OPS.paintImageXObjectRepeat,
  pdfjs.OPS.paintInlineImageXObjectGroup,
  pdfjs.OPS.paintImageMaskXObject,
  pdfjs.OPS.paintImageMaskXObjectRepeat,
]);

export async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();

  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(arrayBuffer),
  });

  let schedulerPromise = null;

  const pages = [];

  // Initialize OCR workers only when required
  const getScheduler = () => {
    if (!schedulerPromise) {
      schedulerPromise = (async () => {
        const scheduler = createScheduler();

        const results = await Promise.allSettled(
          Array.from({ length: WORKER_COUNT }, async () => {
            const worker = await createWorker("eng");

            scheduler.addWorker(worker);
          })
        );

        const failed = results.find(
          (result) => result.status === "rejected"
        );

        if (failed) {
          await scheduler.terminate();
          throw failed.reason;
        }

        console.log("OCR workers initialized");

        return scheduler;
      })();
    }

    return schedulerPromise;
  };

  try {
    const pdf = await loadingTask.promise;

    // Process individual PDF page
    const processPage = async (pageNumber) => {
      const page = await pdf.getPage(pageNumber);

      let canvas = null;

      try {
        // Extract native text and detect images in parallel
        const [textContent, operators] = await Promise.all([
          page.getTextContent(),
          page.getOperatorList(),
        ]);

        const nativeText = textContent.items
          .filter((item) => "str" in item)
          .map((item) => item.str + (item.hasEOL ? "\n" : " "))
          .join("")
          .trim();

        // Check whether page contains images
        const hasImages = operators.fnArray.some(
          (fn) => imageOperators.has(fn)
        );

        let imageText = "";

        if (hasImages || !nativeText) {
          const scheduler = await getScheduler();

          // Optimized rendering resolution
          const baseViewport = page.getViewport({
            scale: 1,
          });

          const scale = Math.min(
            1.5,
            MAX_RESOLUTION /
              Math.max(baseViewport.width, baseViewport.height)
          );

          const viewport = page.getViewport({ scale });

          canvas = document.createElement("canvas");

          const context = canvas.getContext("2d");

          if (!context) {
            throw new Error("Unable to create canvas.");
          }

          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);

          // Render PDF page
          await page.render({
            canvasContext: context,
            viewport,
            background: "white",
          }).promise;

          // Perform OCR using available worker
          const { data } = await scheduler.addJob(
            "recognize",
            canvas
          );

          const ocrText = data.text.trim();

          // Remove duplicate native text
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

              return !normalizedNativeText.includes(
                normalizedLine
              );
            })
            .join("\n");
        }

        console.log(
          `Page ${pageNumber}/${pdf.numPages} processed`
        );

        return {
          pageNumber,
          nativeText,
          imageText,
          text: [nativeText, imageText]
            .filter(Boolean)
            .join("\n\n"),
        };
      } finally {
        // Release canvas memory
        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }

        page.cleanup();
      }
    };

    // Process two pages simultaneously
    for (let i = 1; i <= pdf.numPages; i += WORKER_COUNT) {
      const batch = [];

      for (
        let j = i;
        j < i + WORKER_COUNT && j <= pdf.numPages;
        j++
      ) {
        batch.push(processPage(j));
      }

      const results = await Promise.allSettled(batch);

      for (const result of results) {
        if (result.status === "rejected") {
          throw result.reason;
        }

        pages.push(result.value);
      }
    }

    return pages;
  } finally {
    // Terminate OCR workers
    try {
      if (schedulerPromise) {
        const scheduler = await schedulerPromise.catch(
          () => null
        );

        await scheduler?.terminate();
      }
    } finally {
      // Release PDF resources
      await loadingTask.destroy();
    }
  }
}