import React from "react";
import TextViewer from "./TextViewer";

async function readDocx(blob) {
  const module = await import("mammoth/mammoth.browser.js");
  const mammoth = module.default ?? module;
  const { value } = await mammoth.extractRawText({
    arrayBuffer: await blob.arrayBuffer(),
  });
  return value;
}

export default function DocxViewer({ fileUrl, fileName = "Document.docx" }) {
  return <TextViewer fileUrl={fileUrl} fileName={fileName} read={readDocx} />;
}
