import { PDFDocument, degrees } from "pdf-lib";
export type FileCategory = "pdf" | "image" | "word" | "spreadsheet" | "presentation" | "text" | "archive" | "other";
export type FileHint = { name: string; type?: string };
const extensionMap: Record<string, FileCategory> = { pdf:"pdf",jpg:"image",jpeg:"image",png:"image",webp:"image",gif:"image",tif:"image",tiff:"image",doc:"word",docx:"word",odt:"word",xls:"spreadsheet",xlsx:"spreadsheet",csv:"spreadsheet",ods:"spreadsheet",ppt:"presentation",pptx:"presentation",odp:"presentation",txt:"text",md:"text",rtf:"text",zip:"archive","7z":"archive",rar:"archive" };
export function detectCategory(file: FileHint): FileCategory {
 const ext=file.name.split(".").pop()?.toLowerCase()??""; if(extensionMap[ext]) return extensionMap[ext];
 const mime=(file.type??"").toLowerCase(); if(mime==="application/pdf") return "pdf"; if(mime.startsWith("image/")) return "image"; if(mime.includes("word")) return "word"; if(mime.includes("excel")||mime.includes("spreadsheet")||mime==="text/csv") return "spreadsheet"; if(mime.includes("presentation")||mime.includes("powerpoint")) return "presentation"; if(mime.startsWith("text/")) return "text"; if(mime.includes("zip")||mime.includes("compressed")) return "archive"; return "other";
}
export const categories: {id:FileCategory;label:string}[]=[{id:"pdf",label:"PDF"},{id:"image",label:"Images"},{id:"word",label:"Word"},{id:"spreadsheet",label:"Excel / CSV"},{id:"presentation",label:"PowerPoint"},{id:"text",label:"Text"},{id:"archive",label:"Archives"},{id:"other",label:"Other"}];
export type Operation={id:string;label:string;description:string;category:FileCategory};
const operations:Operation[]=[
 {id:"merge",label:"Merge PDFs",description:"Combine selected PDF files in order.",category:"pdf"},
 {id:"split",label:"Split PDF",description:"Save every page as a separate PDF.",category:"pdf"},
 {id:"rotate",label:"Rotate pages",description:"Rotate all pages by 90 degrees.",category:"pdf"},
 {id:"image-to-pdf",label:"Images to PDF",description:"Combine JPG and PNG images into a PDF.",category:"image"}
];
export const getOperations=(category:FileCategory)=>operations.filter(item=>item.category===category);
export type ProcessedFile={name:string;blob:Blob};
function pdfBlob(bytes:Uint8Array):Blob{const copy=new Uint8Array(bytes.length);copy.set(bytes);return new Blob([copy.buffer],{type:"application/pdf"});}
export async function processFiles(operation:string,files:File[]):Promise<ProcessedFile[]> {
 if(!files.length) throw new Error("Choose at least one file.");
 if(operation==="merge"){
  if(files.length<2) throw new Error("Select at least two PDF files to merge.");
  const out=await PDFDocument.create();
  for(const file of files){if(detectCategory(file)!=="pdf") throw new Error(file.name+" is not a PDF.");const source=await PDFDocument.load(await file.arrayBuffer());(await out.copyPages(source,source.getPageIndices())).forEach(page=>out.addPage(page));}
  return [{name:"merged.pdf",blob:pdfBlob(await out.save())}];
 }
 if(operation==="split"||operation==="rotate"){
  if(files.length!==1||detectCategory(files[0])!=="pdf") throw new Error("Choose exactly one PDF file.");
  const source=await PDFDocument.load(await files[0].arrayBuffer());
  if(operation==="rotate"){source.getPages().forEach(page=>page.setRotation(degrees((page.getRotation().angle+90)%360)));return [{name:files[0].name.replace(/\.pdf$/i,"")+"-rotated.pdf",blob:pdfBlob(await source.save())}];}
  const output:ProcessedFile[]=[];for(const index of source.getPageIndices()){const single=await PDFDocument.create();const [page]=await single.copyPages(source,[index]);single.addPage(page);output.push({name:files[0].name.replace(/\.pdf$/i,"")+"-page-"+(index+1)+".pdf",blob:pdfBlob(await single.save())});}return output;
 }
 if(operation==="image-to-pdf"){
  const out=await PDFDocument.create();
  for(const file of files){const bytes=await file.arrayBuffer();const image=/\.png$/i.test(file.name)||file.type==="image/png"?await out.embedPng(bytes):/\.jpe?g$/i.test(file.name)||file.type==="image/jpeg"?await out.embedJpg(bytes):null;if(!image) throw new Error("Unsupported image: "+file.name+". Use JPG or PNG.");const page=out.addPage([image.width,image.height]);page.drawImage(image,{x:0,y:0,width:image.width,height:image.height});}
  return [{name:"images.pdf",blob:new Blob([await out.save()],{type:"application/pdf"})}];
 }
 throw new Error("This operation is not implemented yet.");
}
