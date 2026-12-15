export type FileCategory = "pdf" | "image" | "word" | "spreadsheet" | "presentation" | "text" | "archive" | "other";

export type FileHint = { name: string; type?: string };
const extensionMap: Record<string, FileCategory> = {
  pdf:"pdf", jpg:"image", jpeg:"image", png:"image", webp:"image", gif:"image", tif:"image", tiff:"image",
  doc:"word", docx:"word", odt:"word", xls:"spreadsheet", xlsx:"spreadsheet", csv:"spreadsheet", ods:"spreadsheet",
  ppt:"presentation", pptx:"presentation", odp:"presentation", txt:"text", md:"text", rtf:"text", zip:"archive", "7z":"archive", rar:"archive"
};
export function detectCategory(file: FileHint): FileCategory {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (extensionMap[ext]) return extensionMap[ext];
  const mime = (file.type ?? "").toLowerCase();
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (mime.includes("word") || mime.includes("wordprocessingml")) return "word";
  if (mime.includes("excel") || mime.includes("spreadsheet") || mime === "text/csv") return "spreadsheet";
  if (mime.includes("presentation") || mime.includes("powerpoint")) return "presentation";
  if (mime.startsWith("text/")) return "text";
  if (mime.includes("zip") || mime.includes("compressed")) return "archive";
  return "other";
}
export type Operation = { id:string; label:string; description:string; category:FileCategory };
const operations: Operation[] = [
  {id:"compress",label:"Compress PDF",description:"Reduce PDF size with quality controls.",category:"pdf"},
  {id:"ocr",label:"OCR",description:"Recognize text in scanned pages.",category:"pdf"},
  {id:"merge",label:"Merge PDFs",description:"Combine multiple PDF files.",category:"pdf"},
  {id:"split",label:"Split PDF",description:"Extract pages or split into files.",category:"pdf"},
  {id:"edit",label:"Edit PDF",description:"Annotate and add text or images.",category:"pdf"},
  {id:"protect",label:"Protect PDF",description:"Encrypt a PDF with a password.",category:"pdf"},
  {id:"image-compress",label:"Compress image",description:"Reduce image size.",category:"image"},
  {id:"image-resize",label:"Resize image",description:"Change image dimensions.",category:"image"},
  {id:"image-to-pdf",label:"Images to PDF",description:"Create a PDF from images.",category:"image"},
  {id:"image-ocr",label:"Image OCR",description:"Extract text from an image.",category:"image"},
  {id:"word-to-pdf",label:"Word to PDF",description:"Convert Word documents to PDF.",category:"word"},
  {id:"excel-to-pdf",label:"Excel to PDF",description:"Convert spreadsheets to PDF.",category:"spreadsheet"},
  {id:"ppt-to-pdf",label:"PowerPoint to PDF",description:"Convert slides to PDF.",category:"presentation"},
  {id:"extract-archive",label:"Extract archive",description:"Inspect and extract supported files.",category:"archive"}
];
export const getOperations = (category:FileCategory) => operations.filter(item => item.category === category);
