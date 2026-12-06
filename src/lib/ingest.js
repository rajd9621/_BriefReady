/* Turns whatever the client sent into plain text.
 * Everything runs in the browser. Nothing is uploaded. */

export const ACCEPT = ".txt,.md,.csv,.pdf,.docx,.png,.jpg,.jpeg,.webp,.bmp";

export function kindOf(file) {
  const name = (file.name || "").toLowerCase();
  const type = file.type || "";
  if (type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".docx")) return "docx";
  if (name.endsWith(".doc")) return "doc";
  if (type.startsWith("image/") || /\.(png|jpe?g|webp|bmp|gif)$/.test(name)) return "image";
  return "text";
}

async function readPdf(file) {
  const pdfjs = await import("pdfjs-dist");
  const workerUrl = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  const pages = [];
  for (let i = 1; i <= Math.min(doc.numPages, 30); i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const line = content.items.map((it) => (it.str || "") + (it.hasEOL ? "\n" : "")).join("");
    pages.push(line.trim());
  }
  return { text: pages.join("\n\n").replace(/\n{3,}/g, "\n\n").trim(), pages: doc.numPages };
}

async function readDocx(file) {
  const mammoth = await import("mammoth/mammoth.browser.js");
  const buf = await file.arrayBuffer();
  const out = await (mammoth.default || mammoth).extractRawText({ arrayBuffer: buf });
  return { text: (out.value || "").replace(/\n{3,}/g, "\n\n").trim() };
}

async function readImage(file) {
  /* OCR is loaded only when an image arrives, so the main bundle stays small. */
  const { createWorker } = await import("tesseract.js");
  const url = URL.createObjectURL(file);
  const worker = await createWorker("eng", 1, {
    workerPath: "/tesseract/worker.min.js",
    corePath: "/tesseract",
    langPath: "/tessdata",
    workerBlobURL: false,
    gzip: true
  });
  try {
    const { data } = await worker.recognize(url);
    return { text: (data.text || "").replace(/\n{3,}/g, "\n\n").trim(), confidence: data.confidence };
  } finally {
    await worker.terminate();
    URL.revokeObjectURL(url);
  }
}

export async function extractText(file) {
  const kind = kindOf(file);
  if (kind === "pdf") {
    const r = await readPdf(file);
    return { ...r, kind };
  }
  if (kind === "docx") {
    const r = await readDocx(file);
    return { ...r, kind };
  }
  if (kind === "doc") {
    throw new Error("Old .doc files cannot be read in the browser. Save it as .docx or .pdf, or paste the text.");
  }
  if (kind === "image") {
    const r = await readImage(file);
    if (!r.text) throw new Error("No readable text found in that image. Try a sharper photo or paste the text.");
    return { ...r, kind };
  }
  const text = await file.text();
  return { text: text.replace(/\n{3,}/g, "\n\n").trim(), kind };
}
