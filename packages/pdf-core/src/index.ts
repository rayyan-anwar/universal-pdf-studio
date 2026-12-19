import { PDFDict, PDFDocument, PDFName, PDFTextField, degrees, rgb, StandardFonts } from "pdf-lib";
import { createWorker } from "tesseract.js";
import { zipSync } from "fflate";

export type FileCategory = "pdf" | "image" | "word" | "spreadsheet" | "presentation" | "text" | "archive" | "other";
export type FileHint = { name: string; type?: string };
export type ProcessedFile = { name: string; blob: Blob };
export type ProcessOptions = { pages?: number[]; text?: string; quality?: number; angle?: number; fields?: Record<string, string>; fieldName?: string };

export const MAX_INPUT_FILE_BYTES = 100 * 1024 * 1024;
export const MAX_BATCH_BYTES = 250 * 1024 * 1024;
export const MAX_PDF_PAGES = 500;

const ENCRYPTED_PDF_MESSAGE = "This PDF is password-protected or encrypted. Password-based PDF processing is not supported yet.";

/** Detect the standard trailer encryption entry before handing untrusted bytes to a parser. */
function assertPdfNotEncryptedBytes(data: ArrayBuffer): void {
  const bytes = new Uint8Array(data);
  const tail = new TextDecoder("latin1").decode(bytes.subarray(Math.max(0, bytes.length - 65536)));
  if (/\/Encrypt\s+(?:\d+\s+\d+\s+R|<<)/.test(tail)) {
    throw new Error(ENCRYPTED_PDF_MESSAGE);
  }
}

async function loadPdf(file: File): Promise<PDFDocument> {
  try {
    const bytes = await file.arrayBuffer();
    assertPdfNotEncryptedBytes(bytes);
    const document = await PDFDocument.load(bytes);
    if (document.getPageCount() > MAX_PDF_PAGES) {
      throw new Error(`PDF exceeds the ${MAX_PDF_PAGES}-page processing limit.`);
    }
    return document;
  } catch (error) {
    if (error instanceof Error && /encrypted/i.test(error.message)) {
      throw new Error(ENCRYPTED_PDF_MESSAGE);
    }
    throw error;
  }
}

const extensions: Record<string, FileCategory> = {
  pdf: "pdf", jpg: "image", jpeg: "image", png: "image", webp: "image", gif: "image",
  tif: "image", tiff: "image", bmp: "image", avif: "image", doc: "word", docx: "word", odt: "word",
  xls: "spreadsheet", xlsx: "spreadsheet", csv: "spreadsheet", ods: "spreadsheet",
  ppt: "presentation", pptx: "presentation", odp: "presentation", txt: "text",
  md: "text", rtf: "text", zip: "archive", "7z": "archive", rar: "archive"
};

export function detectCategory(file: FileHint): FileCategory {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (extensions[ext]) return extensions[ext];
  const mime = (file.type ?? "").toLowerCase();
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (mime.includes("word")) return "word";
  if (mime.includes("excel") || mime.includes("spreadsheet") || mime === "text/csv") return "spreadsheet";
  if (mime.includes("presentation") || mime.includes("powerpoint")) return "presentation";
  if (mime.startsWith("text/")) return "text";
  if (mime.includes("zip") || mime.includes("compressed")) return "archive";
  return "other";
}

export const categories: { id: FileCategory; label: string }[] = [
  { id: "pdf", label: "PDF" }, { id: "image", label: "Images" }, { id: "word", label: "Word" },
  { id: "spreadsheet", label: "Excel / CSV" }, { id: "presentation", label: "PowerPoint" },
  { id: "text", label: "Text" }, { id: "archive", label: "Archives" }, { id: "other", label: "Other" }
];

export type Operation = { id: string; label: string; description: string; category: FileCategory };
const operations: Operation[] = [
  { id: "merge", label: "Merge PDFs", description: "Combine selected PDF files in order.", category: "pdf" },
  { id: "split", label: "Split PDF", description: "Save every page as a separate PDF.", category: "pdf" },
  { id: "extract", label: "Extract pages", description: "Save selected pages as a new PDF.", category: "pdf" },
  { id: "remove-pages", label: "Remove pages", description: "Remove selected pages from a PDF.", category: "pdf" },
  { id: "reorder", label: "Reorder pages", description: "Arrange pages in a custom order.", category: "pdf" },
  { id: "rotate", label: "Rotate all pages", description: "Rotate every page by 90 degrees.", category: "pdf" },
  { id: "rotate-selected", label: "Rotate selected pages", description: "Rotate only the pages you specify by 90 degrees.", category: "pdf" },
  { id: "clean-metadata", label: "Clear PDF metadata", description: "Clear user-set title, author, subject and keyword fields from the PDF Info dictionary.", category: "pdf" },
  { id: "page-numbers", label: "Add page numbers", description: "Stamp page numbers onto every page.", category: "pdf" },
  { id: "watermark", label: "Add watermark", description: "Add a text watermark to every page.", category: "pdf" },
  { id: "optimize", label: "Optimize PDF", description: "Rewrite PDF structure and compare output size.", category: "pdf" },
  { id: "fill-form", label: "Fill PDF text fields", description: "Fill existing AcroForm text fields in a PDF.", category: "pdf" },
  { id: "create-form-field", label: "Create text form field", description: "Add a fillable text field to the first page of a PDF.", category: "pdf" },
  { id: "compare-pdfs", label: "Compare PDF details", description: "Compare file size, page count and document information for selected PDFs.", category: "pdf" },
  { id: "pdf-to-images", label: "PDF to PNG images", description: "Render every PDF page as a PNG image.", category: "pdf" },
  { id: "ocr-pdf", label: "OCR scanned PDF", description: "Recognize text on scanned PDF pages and save it as a text file.", category: "pdf" },
  { id: "ocr-searchable-pdf", label: "Create searchable PDF", description: "Rebuild scanned pages with an OCR text layer (English only).", category: "pdf" },
  { id: "typed-signature", label: "Add typed signature", description: "Place a typed name on the last page (not a cryptographic signature).", category: "pdf" },
  { id: "image-to-pdf", label: "Images to PDF", description: "Combine browser-supported images into a PDF.", category: "image" },
  { id: "image-compress", label: "Compress images", description: "Re-encode images as optimized JPEG files.", category: "image" },
  { id: "ocr-image", label: "OCR image", description: "Recognize text in an image and save it as a text file.", category: "image" },
  { id: "text-to-pdf", label: "Text / Markdown to PDF", description: "Create a paginated PDF from UTF-8 text or Markdown files.", category: "text" },
  { id: "csv-to-pdf", label: "CSV to PDF", description: "Render CSV rows as a paginated plain-text PDF.", category: "spreadsheet" }
];
export const getOperations = (category: FileCategory) => operations.filter(item => item.category === category);

/** Lists fillable text-field names from an existing PDF form. */
export async function getPdfTextFieldNames(file: File): Promise<string[]> {
  const form = (await loadPdf(file)).getForm();
  return form.getFields().filter((field): field is PDFTextField => field instanceof PDFTextField).map(field => field.getName());
}

/** Creates compact local page thumbnails for the visual page-order editor. */
export async function getPdfPageThumbnails(file: File, limit = 100): Promise<{ pageCount: number; thumbnails: { page: number; src: string }[] }> {
  if (detectCategory(file) !== "pdf") throw new Error("Choose a PDF file.");
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url).toString();
  const data = await file.arrayBuffer();
  assertPdfNotEncryptedBytes(data);
  const pdfDocument = await pdfjs.getDocument({ data }).promise;
  try {
    if (pdfDocument.numPages > MAX_PDF_PAGES) throw new Error("PDF exceeds the " + MAX_PDF_PAGES + "-page processing limit.");
    const thumbnails: { page: number; src: string }[] = [];
    for (let pageNumber = 1; pageNumber <= Math.min(pdfDocument.numPages, limit); pageNumber++) {
      const page = await pdfDocument.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 0.24 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas rendering is unavailable.");
      await page.render({ canvasContext: context, viewport }).promise;
      thumbnails.push({ page: pageNumber, src: canvas.toDataURL("image/jpeg", 0.55) });
      page.cleanup();
    }
    return { pageCount: pdfDocument.numPages, thumbnails };
  } finally { await pdfDocument.destroy(); }
}

/** Reads page count for the visual page-order editor without uploading the PDF. */
export async function getPdfPageCount(file: File): Promise<number> {
  if (detectCategory(file) !== "pdf") throw new Error("Choose a PDF file.");
  return (await loadPdf(file)).getPageCount();
}

function pdfBlob(bytes: Uint8Array): Blob {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: "application/pdf" });
}
function isImageFile(file: File): boolean {
  return file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|tiff?|bmp|avif)$/i.test(file.name);
}

function parsePages(pages: number[] | undefined, count: number): number[] {
  if (!pages?.length) throw new Error("Enter valid page numbers, starting at 1.");
  if (pages.some(n => !Number.isInteger(n) || n < 1 || n > count)) {
    throw new Error("Page numbers must be whole numbers between 1 and " + count + ".");
  }
  if (new Set(pages).size !== pages.length) throw new Error("Do not repeat page numbers.");
  return [...pages].sort((a, b) => a - b);
}

export async function processFiles(operation: string, files: File[], options: ProcessOptions = {}): Promise<ProcessedFile[]> {
  if (!files.length) throw new Error("Choose at least one file.");
  const totalBytes = files.reduce((total, file) => total + file.size, 0);
  if (files.some(file => file.size > MAX_INPUT_FILE_BYTES)) {
    throw new Error("Each input file must be 100 MB or smaller.");
  }
  if (totalBytes > MAX_BATCH_BYTES) {
    throw new Error("The combined input size must be 250 MB or smaller.");
  }

  if (operation === "ocr-searchable-pdf") {
    const language = (options.text?.trim() || "eng").toLowerCase();
    if (language !== "eng") throw new Error("Searchable PDF currently supports English OCR only. Use OCR scanned PDF for English or Hindi text output.");
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url).toString();
    const worker = await createWorker(language);
    try {
      const output: ProcessedFile[] = [];
      for (const file of files) {
        if (detectCategory(file) !== "pdf") throw new Error(file.name + " is not a PDF.");
        const data = await file.arrayBuffer();
        assertPdfNotEncryptedBytes(data);
        const source = await pdfjs.getDocument({ data }).promise;
        try {
          if (source.numPages > MAX_PDF_PAGES) throw new Error("PDF exceeds the " + MAX_PDF_PAGES + "-page processing limit.");
          const rebuilt = await PDFDocument.create();
          const font = await rebuilt.embedFont(StandardFonts.Helvetica);
          for (let pageNumber = 1; pageNumber <= source.numPages; pageNumber++) {
            const page = await source.getPage(pageNumber);
            const scale = 1.5;
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas rendering is unavailable.");
            await page.render({ canvasContext: context, viewport }).promise;
            const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Page image encoding failed.")), "image/png"));
            const image = await rebuilt.embedPng(await png.arrayBuffer());
            const width = viewport.width / scale;
            const height = viewport.height / scale;
            const outputPage = rebuilt.addPage([width, height]);
            outputPage.drawImage(image, { x: 0, y: 0, width, height });
            const recognized = await worker.recognize(canvas);
            const recognizedWords = (recognized.data as unknown as { words?: { text?: string; bbox?: { x0: number; y0: number; x1: number; y1: number } }[] }).words ?? [];
            for (const word of recognizedWords) {
              const text = String(word.text ?? "").trim();
              const box = word.bbox;
              if (!text || !box || !Number.isFinite(box.x0) || !Number.isFinite(box.y0) || !Number.isFinite(box.x1) || !Number.isFinite(box.y1)) continue;
              const fontSize = Math.max(4, Math.min(36, (box.y1 - box.y0) / scale));
              try {
                outputPage.drawText(text, {
                  x: Math.max(0, box.x0 / scale),
                  y: Math.max(0, height - box.y1 / scale),
                  size: fontSize,
                  font,
                  color: rgb(0, 0, 0),
                  opacity: 0.015
                });
              } catch {
                // Ignore words that cannot be encoded by the embedded standard font.
              }
            }
            page.cleanup();
          }
          output.push({ name: file.name.replace(/\.pdf$/i, "") + "-searchable.pdf", blob: pdfBlob(await rebuilt.save({ useObjectStreams: true })) });
        } finally { await source.destroy(); }
      }
      return output;
    } finally { await worker.terminate(); }
  }

  if (operation === "ocr-pdf") {
    const language = (options.text?.trim() || "eng").toLowerCase();
    if (!["eng", "hin"].includes(language)) throw new Error("OCR language must be eng or hin.");
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url).toString();
    const worker = await createWorker(language);
    try {
      const output: ProcessedFile[] = [];
      for (const file of files) {
        if (detectCategory(file) !== "pdf") throw new Error(file.name + " is not a PDF.");
        const data = await file.arrayBuffer();
        assertPdfNotEncryptedBytes(data);
        const pdfDocument = await pdfjs.getDocument({ data }).promise;
        try {
          if (pdfDocument.numPages > MAX_PDF_PAGES) throw new Error("PDF exceeds the " + MAX_PDF_PAGES + "-page processing limit.");
          const text: string[] = [];
          for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
            const page = await pdfDocument.getPage(pageNumber);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas rendering is unavailable.");
            await page.render({ canvasContext: context, viewport }).promise;
            const result = await worker.recognize(canvas);
            text.push("Page " + pageNumber + "\n" + result.data.text);
            page.cleanup();
          }
          output.push({ name: file.name.replace(/\.pdf$/i, "") + "-ocr.txt", blob: new Blob([text.join("\n\n")], { type: "text/plain;charset=utf-8" }) });
        } finally { await pdfDocument.destroy(); }
      }
      return output;
    } finally { await worker.terminate(); }
  }
  if (operation === "pdf-to-images") {
    const output: ProcessedFile[] = [];
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.mjs", import.meta.url).toString();
    for (const file of files) {
      if (detectCategory(file) !== "pdf") throw new Error(file.name + " is not a PDF.");
      const data = await file.arrayBuffer();
      assertPdfNotEncryptedBytes(data);
      const pdfDocument = await pdfjs.getDocument({ data }).promise;
      try {
        if (pdfDocument.numPages > MAX_PDF_PAGES) throw new Error("PDF exceeds the " + MAX_PDF_PAGES + "-page processing limit.");
        for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber++) {
          const page = await pdfDocument.getPage(pageNumber);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) throw new Error("Canvas rendering is unavailable.");
          await page.render({ canvasContext: context, viewport }).promise;
          const image = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG encoding failed.")), "image/png"));
          output.push({ name: file.name.replace(/\.pdf$/i, "") + "-page-" + pageNumber + ".png", blob: image });
          page.cleanup();
        }
      } finally { await pdfDocument.destroy(); }
    }
    return output;
  }

    if (operation === "compare-pdfs") {
    if (files.length < 2 || files.some(file => detectCategory(file) !== "pdf")) throw new Error("Select at least two PDF files to compare.");
    const details = [];
    for (const file of files) {
      const document = await loadPdf(file);
      details.push({ name: file.name, bytes: file.size, pages: document.getPageCount(), title: document.getTitle() || "(not set)", author: document.getAuthor() || "(not set)" });
    }
    const report = ["PDF comparison report", "Scope: file size, page count, title and author only; page contents are not compared.", "", ...details.map(item => [item.name, "Size: " + item.bytes + " bytes", "Pages: " + item.pages, "Title: " + item.title, "Author: " + item.author].join(" | "))].join(String.fromCharCode(10));
    return [{ name: "pdf-comparison.txt", blob: new Blob([report], { type: "text/plain;charset=utf-8" }) }];
  }

    // Reuse single-file validation for batch edits.
  if (files.length > 1 && ["extract", "remove-pages", "reorder", "rotate", "rotate-selected", "clean-metadata", "page-numbers", "watermark", "optimize", "fill-form", "create-form-field", "typed-signature", "pdf-to-images", "ocr-pdf", "ocr-searchable-pdf"].includes(operation)) {
    const output: ProcessedFile[] = [];
    for (const file of files) output.push(...await processFiles(operation, [file], options));
    return output;
  }

  if (operation === "create-form-field") {
    if (files.length !== 1 || detectCategory(files[0]) !== "pdf") throw new Error("Choose one PDF to add a form field.");
    const name = options.fieldName?.trim();
    if (!name || name.length > 80 || !/^[A-Za-z][A-Za-z0-9_.-]*$/.test(name)) {
      throw new Error("Field name must be 1-80 characters, start with a letter, and contain only letters, numbers, dots, underscores or hyphens.");
    }
    const document = await loadPdf(files[0]);
    const form = document.getForm();
    if (form.getFields().some(field => field.getName() === name)) throw new Error("A form field with that name already exists.");
    const field = form.createTextField(name);
    field.setText(options.text ?? "");
    field.addToPage(document.getPage(0), { x: 48, y: 48, width: 260, height: 28, borderWidth: 1 });
    return [{ name: files[0].name.replace(/\.pdf$/i, "") + "-with-form-field.pdf", blob: pdfBlob(await document.save({ useObjectStreams: true })) }];
  }

  if (operation === "text-to-pdf" || operation === "csv-to-pdf") {
    const isCsv = (file: File) => file.type === "text/csv" || /\.csv$/i.test(file.name);
    const inputs = files.filter(file => operation === "csv-to-pdf" ? isCsv(file) : (["text/plain", "text/markdown", ""].includes(file.type) && /\.(txt|md)$/i.test(file.name)) || /\.(txt|md)$/i.test(file.name));
    if (inputs.length !== files.length) throw new Error(operation === "csv-to-pdf" ? "Choose only CSV files." : "Choose only TXT or Markdown files.");
    const output: ProcessedFile[] = [];
    for (const file of inputs) {
      const source = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      const document = await PDFDocument.create();
      const font = await document.embedFont(StandardFonts.Helvetica);
      const pageWidth = 612;
      const pageHeight = 792;
      const margin = 48;
      const fontSize = 10;
      const lineHeight = 14;
      const maxChars = 92;
      let page = document.addPage([pageWidth, pageHeight]);
      let y = pageHeight - margin;
      const lines: string[] = [];
      for (const rawLine of source.replace(/\t/g, "    ").split(/\r?\n/)) {
        if (!rawLine) { lines.push(""); continue; }
        for (let index = 0; index < rawLine.length; index += maxChars) lines.push(rawLine.slice(index, index + maxChars));
      }
      for (const line of lines) {
        if (y < margin) { page = document.addPage([pageWidth, pageHeight]); y = pageHeight - margin; }
        const safeLine = line.replace(/[^\x20-\x7E]/g, "?");
        page.drawText(safeLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0), maxWidth: pageWidth - margin * 2 });
        y -= lineHeight;
      }
      output.push({ name: file.name.replace(/\.(txt|md|csv)$/i, "") + ".pdf", blob: pdfBlob(await document.save({ useObjectStreams: true })) });
    }
    return output;
  }

  if (operation === "merge") {
    if (files.length < 2) throw new Error("Select at least two PDF files to merge.");
    const out = await PDFDocument.create();
    for (const file of files) {
      if (detectCategory(file) !== "pdf") throw new Error(file.name + " is not a PDF.");
      const source = await loadPdf(file);
      (await out.copyPages(source, source.getPageIndices())).forEach(page => out.addPage(page));
    }
    return [{ name: "merged.pdf", blob: pdfBlob(await out.save({ useObjectStreams: true })) }];
  }

  if (operation === "image-to-pdf") {
    const out = await PDFDocument.create();
    for (const file of files) {
      if (!isImageFile(file)) throw new Error(file.name + " is not an image.");
      let image;
      if (/\.jpe?g$/i.test(file.name) || file.type === "image/jpeg") {
        image = await out.embedJpg(await file.arrayBuffer());
      } else if (/\.png$/i.test(file.name) || file.type === "image/png") {
        image = await out.embedPng(await file.arrayBuffer());
      } else {
        // Browser decoding handles WebP, GIF, BMP, AVIF and TIFF where supported.
        let bitmap: ImageBitmap;
        try { bitmap = await createImageBitmap(file); }
        catch { throw new Error("This browser cannot decode " + file.name + ". Try converting it to JPG or PNG first."); }
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext("2d");
        if (!context) { bitmap.close(); throw new Error("Image canvas is unavailable."); }
        context.drawImage(bitmap, 0, 0);
        bitmap.close();
        const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Image conversion failed.")), "image/png"));
        image = await out.embedPng(await png.arrayBuffer());
      }
      const page = out.addPage([image.width, image.height]);
      page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
    }
    return [{ name: "images.pdf", blob: pdfBlob(await out.save({ useObjectStreams: true })) }];
  }

  if (operation === "ocr-image") {
    const language = (options.text?.trim() || "eng").toLowerCase();
    if (!["eng", "hin"].includes(language)) throw new Error("OCR language must be eng or hin.");
    const worker = await createWorker(language);
    try {
      const results: ProcessedFile[] = [];
      for (const file of files) {
        if (!isImageFile(file)) throw new Error(file.name + " is not an image.");
        const result = await worker.recognize(file);
        results.push({ name: file.name.replace(/\.[^.]+$/, "") + ".txt", blob: new Blob([result.data.text], { type: "text/plain;charset=utf-8" }) });
      }
      return results;
    } finally {
      await worker.terminate();
    }
  }

  if (operation === "image-compress") {
    const output: ProcessedFile[] = [];
    for (const file of files) {
      if (!isImageFile(file)) throw new Error(file.name + " is not an image.");
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { bitmap.close(); throw new Error("Image canvas is unavailable."); }
      ctx.drawImage(bitmap, 0, 0);
      bitmap.close();
      const requestedQuality = options.quality ?? .78;
      if (!Number.isFinite(requestedQuality)) throw new Error("Image quality must be a valid number.");
      const quality = Math.min(.92, Math.max(.35, requestedQuality));
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Image encoding failed.")), "image/jpeg", quality));
      output.push({ name: file.name.replace(/\.[^.]+$/, "") + ".jpg", blob });
    }
    return output;
  }

  if (["split", "rotate", "rotate-selected", "extract", "remove-pages", "reorder", "page-numbers", "watermark", "optimize", "clean-metadata", "fill-form", "typed-signature"].includes(operation)) {
    if (operation === "split") {
      if (files.some(file => detectCategory(file) !== "pdf")) throw new Error("Select only PDF files to split.");
      const output: ProcessedFile[] = [];
      for (const file of files) {
        const document = await loadPdf(file);
        for (const index of document.getPageIndices()) {
          const single = await PDFDocument.create();
          const [page] = await single.copyPages(document, [index]);
          single.addPage(page);
          output.push({ name: file.name.replace(/\.pdf$/i, "") + "-page-" + (index + 1) + ".pdf", blob: pdfBlob(await single.save()) });
        }
      }
      return output;
    }
    if (files.length !== 1 || detectCategory(files[0]) !== "pdf") throw new Error("Choose exactly one PDF file.");
    const source = await loadPdf(files[0]);
    const pages = source.getPages();

    if (operation === "reorder") {
      const order = options.pages ?? [];
      if (order.length !== pages.length || new Set(order).size !== pages.length || order.some(n => !Number.isInteger(n) || n < 1 || n > pages.length)) {
        throw new Error("Enter every page number exactly once, in the desired order.");
      }
      const out = await PDFDocument.create();
      (await out.copyPages(source, order.map(n => n - 1))).forEach(page => out.addPage(page));
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + "-reordered.pdf", blob: pdfBlob(await out.save()) }];
    }
    if (operation === "rotate" || operation === "rotate-selected") {
      const angle = options.angle ?? 90;
      if (!Number.isInteger(angle) || angle % 90 !== 0 || angle < -270 || angle > 270 || angle === 0) {
        throw new Error("Rotation must be -270, -180, -90, 90, 180 or 270 degrees.");
      }
      const selectedPages = operation === "rotate" ? pages : parsePages(options.pages, pages.length).map(number => pages[number - 1]);
      selectedPages.forEach(page => page.setRotation(degrees(((page.getRotation().angle + angle) % 360 + 360) % 360)));
      const suffix = angle === 90 ? "rotated" : "rotated-" + (angle < 0 ? "minus-" + Math.abs(angle) : angle);
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + (operation === "rotate" ? "-" + suffix : "-selected-" + suffix) + ".pdf", blob: pdfBlob(await source.save()) }];
    }
    if (operation === "fill-form") {
      const form = source.getForm();
      const textFields = form.getFields().filter((field): field is PDFTextField => field instanceof PDFTextField);
      if (!textFields.length) throw new Error("This PDF has no fillable text fields.");
      const values = options.fields ?? {};
      for (const name of Object.keys(values)) {
        const field = textFields.find(item => item.getName() === name);
        if (!field) throw new Error("Unknown PDF text field: " + name);
        field.setText(values[name]);
      }
      if (!Object.keys(values).length) throw new Error("No form field values were supplied.");
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + "-filled.pdf", blob: pdfBlob(await source.save()) }];
    }
    if (operation === "typed-signature") {
      const signature = options.text?.trim() ?? "";
      if (!signature || signature.length > 80) throw new Error("Enter a signature name of 1 to 80 characters.");
      const page = pages[pages.length - 1];
      const { width } = page.getSize();
      const font = await source.embedFont(StandardFonts.TimesRomanItalic);
      page.drawText(signature, { x: Math.max(24, width - 220), y: 48, size: 18, font, color: rgb(.12, .12, .12), maxWidth: 190 });
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + "-signed.pdf", blob: pdfBlob(await source.save()) }];
    }
    if (operation === "clean-metadata") {
      const infoRef = source.context.trailerInfo.Info;
      if (infoRef) {
        const info = source.context.lookup(infoRef);
        if (info instanceof PDFDict) {
          for (const key of ["Title", "Author", "Subject", "Keywords"]) {
            info.delete(PDFName.of(key));
          }
        }
      }
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + "-metadata-cleaned.pdf", blob: pdfBlob(await source.save()) }];
    }
    if (operation === "extract" || operation === "remove-pages") {
      const selected = parsePages(options.pages, pages.length);
      const keep = operation === "extract" ? selected.map(n => n - 1) : pages.map((_, i) => i).filter(i => !selected.includes(i + 1));
      if (!keep.length) throw new Error("At least one page must remain.");
      const out = await PDFDocument.create();
      (await out.copyPages(source, keep)).forEach(page => out.addPage(page));
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + (operation === "extract" ? "-extracted" : "-edited") + ".pdf", blob: pdfBlob(await out.save()) }];
    }
    if (operation === "page-numbers" || operation === "watermark") {
      const watermark = options.text?.trim() || "CONFIDENTIAL";
      if (operation === "watermark" && watermark.length > 120) throw new Error("Watermark text must be 120 characters or fewer.");
      const font = await source.embedFont(StandardFonts.Helvetica);
      pages.forEach((page, index) => {
        const { width, height } = page.getSize();
        if (operation === "page-numbers") page.drawText(String(index + 1), { x: width / 2 - 5, y: 18, size: 10, font, color: rgb(.35, .35, .35) });
        else page.drawText(watermark, { x: width * .18, y: height * .5, size: 32, font, color: rgb(.72, .72, .72), rotate: degrees(-35), opacity: .35 });
      });
      return [{ name: files[0].name.replace(/\.pdf$/i, "") + (operation === "page-numbers" ? "-numbered" : "-watermarked") + ".pdf", blob: pdfBlob(await source.save()) }];
    }
    const before = files[0].size;
    const optimized = pdfBlob(await source.save({ useObjectStreams: true, objectsPerTick: 50 }));
    if (optimized.size >= before) throw new Error("Structural optimization did not reduce this PDF. No output was offered because it would be larger or equal.");
    return [{ name: files[0].name.replace(/\.pdf$/i, "") + "-optimized.pdf", blob: optimized }];
  }
  throw new Error("This operation is not implemented yet.");
}


export async function packageProcessedFiles(files: ProcessedFile[]): Promise<ProcessedFile[]> {
  if (files.length <= 1) return files;
  const entries: Record<string, Uint8Array> = {};
  for (const file of files) {
    const safeName = file.name.replace(/[\\\\/:*?"<>|]/g, "_").slice(0, 180) || "output";
    let name = safeName;
    let suffix = 2;
    while (Object.hasOwn(entries, name)) {
      const dot = safeName.lastIndexOf(".");
      name = dot > 0 ? safeName.slice(0, dot) + " (" + suffix++ + ")" + safeName.slice(dot) : safeName + " (" + suffix++ + ")";
    }
    entries[name] = new Uint8Array(await file.blob.arrayBuffer());
  }
  const archive = zipSync(entries, { level: 6 });
  const bytes = new Uint8Array(archive.length);
  bytes.set(archive);
  return [{ name: "universal-pdf-studio-output.zip", blob: new Blob([bytes.buffer], { type: "application/zip" }) }];
}
