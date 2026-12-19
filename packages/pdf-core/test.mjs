import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { unzipSync } from "fflate";
import { detectCategory, getOperations, getPdfTextFieldNames, processFiles, packageProcessedFiles, MAX_INPUT_FILE_BYTES, MAX_BATCH_BYTES } from "./src/index.ts";

const makePdf = async (count, name = "sample.pdf") => {
  const pdf = await PDFDocument.create();
  for (let i = 0; i < count; i++) pdf.addPage();
  return new File([await pdf.save()], name, { type: "application/pdf" });
};
const readPages = async file => (await PDFDocument.load(await file.blob.arrayBuffer())).getPageCount();

assert.equal(detectCategory({ name: "report.pdf" }), "pdf");
await assert.rejects(
  () => processFiles("split", [{ name: "oversized.pdf", size: MAX_INPUT_FILE_BYTES + 1, type: "application/pdf" }]),
  /100 MB or smaller/
);
await assert.rejects(
  () => processFiles("merge", [
    { name: "a.pdf", size: 90 * 1024 * 1024, type: "application/pdf" },
    { name: "b.pdf", size: 90 * 1024 * 1024, type: "application/pdf" },
    { name: "c.pdf", size: 90 * 1024 * 1024, type: "application/pdf" }
  ]),
  /250 MB or smaller/
);
assert.equal(detectCategory({ name: "photo.jpeg" }), "image");
assert.equal(detectCategory({ name: "animation.webp" }), "image");
assert.equal(detectCategory({ name: "scan.bmp" }), "image");
assert.equal(detectCategory({ name: "photo.avif" }), "image");
const encryptedLikePdf = new File(["%PDF-1.7\\ntrailer\\n<< /Size 8 /Root 1 0 R /Encrypt 7 0 R >>\\n%%EOF"], "locked.pdf", { type: "application/pdf" });
await assert.rejects(() => processFiles("rotate", [encryptedLikePdf]), /password-protected or encrypted/);
await assert.rejects(() => processFiles("split", [encryptedLikePdf]), /password-protected or encrypted/);
assert.equal(getOperations("pdf").some(op => op.id === "extract"), true);
assert.equal(getOperations("pdf").some(op => op.id === "clean-metadata"), true);
assert.equal(getOperations("pdf").some(op => op.id === "fill-form"), true);
assert.equal(getOperations("pdf").some(op => op.id === "ocr-searchable-pdf"), true);
assert.equal(getOperations("text").some(op => op.id === "text-to-pdf"), true);
assert.equal(getOperations("spreadsheet").some(op => op.id === "csv-to-pdf"), true);

const batch = await packageProcessedFiles([
  { name: "first.txt", blob: new Blob(["first"]) },
  { name: "first.txt", blob: new Blob(["second"]) }
]);
const zipEntries = unzipSync(new Uint8Array(await batch[0].blob.arrayBuffer()));
assert.deepEqual(Object.keys(zipEntries).sort(), ["first (2).txt", "first.txt"]);
assert.equal(new TextDecoder().decode(zipEntries["first.txt"]), "first");
assert.equal(new TextDecoder().decode(zipEntries["first (2).txt"]), "second");

const three = await makePdf(3);
const split = await processFiles("split", [three]);
assert.equal(split.length, 3);
const splitBatch = await processFiles("split", [three, await makePdf(2, "second.pdf")]);
assert.equal(splitBatch.length, 5);
assert.ok(splitBatch.some(file => file.name === "second-page-2.pdf"));
assert.deepEqual(await Promise.all(split.map(async item => (await PDFDocument.load(await item.blob.arrayBuffer())).getPageCount())), [1, 1, 1]);

const extracted = await processFiles("extract", [three], { pages: [1, 3] });
assert.equal(await readPages(extracted[0]), 2);
const removed = await processFiles("remove-pages", [three], { pages: [2] });
assert.equal(await readPages(removed[0]), 2);
const batchExtract = await processFiles("extract", [three, await makePdf(2, "batch-two.pdf")], { pages: [1] });
assert.deepEqual(batchExtract.map(file => file.name), ["sample-extracted.pdf", "batch-two-extracted.pdf"]);
assert.deepEqual(await Promise.all(batchExtract.map(readPages)), [1, 1]);
const batchWatermark = await processFiles("watermark", [three, await makePdf(1, "batch-mark.pdf")], { text: "FREE BATCH" });
assert.equal(batchWatermark.length, 2);
assert.deepEqual(await Promise.all(batchWatermark.map(readPages)), [3, 1]);
const batchArchive = await packageProcessedFiles(batchWatermark);
assert.equal(Object.keys(unzipSync(new Uint8Array(await batchArchive[0].blob.arrayBuffer()))).length, 2);
const reorderSource = await PDFDocument.create();
for (const size of [100, 200, 300]) reorderSource.addPage([size, size]);
const reorderFile = new File([await reorderSource.save()], "order.pdf", { type: "application/pdf" });
const reordered = await processFiles("reorder", [reorderFile], { pages: [3, 1, 2] });
const reorderedPdf = await PDFDocument.load(await reordered[0].blob.arrayBuffer());
assert.deepEqual(reorderedPdf.getPages().map(page => page.getWidth()), [300, 100, 200]);
await assert.rejects(() => processFiles("reorder", [reorderFile], { pages: [1, 1, 3] }), /every page number exactly once/);
await assert.rejects(() => processFiles("extract", [three], { pages: [1, 99] }), /between 1 and 3/);
await assert.rejects(() => processFiles("remove-pages", [three], { pages: [2, 2] }), /Do not repeat page numbers/);
await assert.rejects(() => processFiles("extract", [three], { pages: [] }), /Enter valid page numbers/);
await assert.rejects(() => processFiles("watermark", [three], { text: "x".repeat(121) }), /120 characters or fewer/);

const rotated = await processFiles("rotate", [three]);
assert.equal(await readPages(rotated[0]), 3);
const selectiveSource = await PDFDocument.create();
for (let i = 0; i < 3; i++) selectiveSource.addPage();
const selectiveFile = new File([await selectiveSource.save()], "selective.pdf", { type: "application/pdf" });
const selective = await processFiles("rotate-selected", [selectiveFile], { pages: [2] });
const selectivePdf = await PDFDocument.load(await selective[0].blob.arrayBuffer());
assert.deepEqual(selectivePdf.getPages().map(page => page.getRotation().angle), [0, 90, 0]);
const customRotated = await processFiles("rotate", [selectiveFile], { angle: 180 });
const customRotatedPdf = await PDFDocument.load(await customRotated[0].blob.arrayBuffer());
assert.deepEqual(customRotatedPdf.getPages().map(page => page.getRotation().angle), [180, 180, 180]);
const customSelective = await processFiles("rotate-selected", [selectiveFile], { pages: [1, 3], angle: -90 });
const customSelectivePdf = await PDFDocument.load(await customSelective[0].blob.arrayBuffer());
assert.deepEqual(customSelectivePdf.getPages().map(page => page.getRotation().angle), [270, 0, 270]);
await assert.rejects(() => processFiles("rotate", [selectiveFile], { angle: 45 }), /Rotation must be/);
await assert.rejects(() => processFiles("rotate-selected", [selectiveFile], { pages: [4] }), /between 1 and 3/);
const tagged = await PDFDocument.create();
tagged.addPage();
tagged.setTitle("Private title");
tagged.setAuthor("Private author");
tagged.setKeywords(["private", "confidential"]);
tagged.setCreator("Test creator");
const taggedFile = new File([await tagged.save()], "private.pdf", { type: "application/pdf" });
const cleaned = await processFiles("clean-metadata", [taggedFile]);
const cleanedPdf = await PDFDocument.load(await cleaned[0].blob.arrayBuffer());
assert.equal(cleanedPdf.getTitle(), undefined);
assert.equal(cleanedPdf.getAuthor(), undefined);
assert.equal(cleanedPdf.getKeywords(), undefined);
assert.ok(cleanedPdf.getCreator());
const formPdf = await PDFDocument.create();
formPdf.addPage();
formPdf.getForm().createTextField("contact.full_name");
const formFile = new File([await formPdf.save()], "form.pdf", { type: "application/pdf" });
assert.deepEqual(await getPdfTextFieldNames(formFile), ["contact.full_name"]);
const formOutput = await processFiles("fill-form", [formFile], { fields: { "contact.full_name": "Rayyan" } });
const filled = await PDFDocument.load(await formOutput[0].blob.arrayBuffer());
assert.equal(filled.getForm().getTextField("contact.full_name").getText(), "Rayyan");
const createdField = await processFiles("create-form-field", [three], { fieldName: "reviewer_name", text: "Reviewer" });
const createdFieldPdf = await PDFDocument.load(await createdField[0].blob.arrayBuffer());
assert.equal(createdFieldPdf.getForm().getTextField("reviewer_name").getText(), "Reviewer");
await assert.rejects(() => processFiles("create-form-field", [three], { fieldName: "bad name" }), /Field name must be/);
await assert.rejects(() => processFiles("create-form-field", [formFile], { fieldName: "contact.full_name" }), /already exists/);
await assert.rejects(() => processFiles("fill-form", [formFile], { fields: { unknown: "x" } }), /Unknown PDF text field/);
const signedOutput = await processFiles("typed-signature", [three], { text: "Rayyan Anwaar" });
assert.equal(await readPages(signedOutput[0]), 3);
await assert.rejects(() => processFiles("typed-signature", [three], { text: "" }), /1 to 80 characters/);

const compare = await processFiles("compare-pdfs", [await makePdf(1, "compare-a.pdf"), await makePdf(2, "compare-b.pdf")]);
const compareText = await compare[0].blob.text();
assert.match(compareText, /Scope: file size, page count, title and author only/);
assert.match(compareText, /compare-a.pdf/);
assert.match(compareText, /Pages: 2/);
await assert.rejects(() => processFiles("compare-pdfs", [three]), /at least two PDF files/);

const merged = await processFiles("merge", [await makePdf(1, "a.pdf"), await makePdf(2, "b.pdf")]);
assert.equal(await readPages(merged[0]), 3);
const numbered = await processFiles("page-numbers", [three]);
assert.equal(await readPages(numbered[0]), 3);
const watermarked = await processFiles("watermark", [three], { text: "TEST" });
assert.equal(await readPages(watermarked[0]), 3);

// Parser regression cases: empty and malformed inputs must fail cleanly.
await assert.rejects(() => processFiles("rotate", [new File([], "empty.pdf", { type: "application/pdf" })]));
await assert.rejects(() => processFiles("rotate", [new File(["not a PDF"], "broken.pdf", { type: "application/pdf" })]));

// Exercise a larger page-count document and verify every split output remains a valid one-page PDF.
const large = await makePdf(64, "large-page-count.pdf");
const largeSplit = await processFiles("split", [large]);
assert.equal(largeSplit.length, 64);
assert.equal(await readPages(largeSplit[0]), 1);
assert.equal(await readPages(largeSplit[63]), 1);

const textOutput = await processFiles("text-to-pdf", [new File(["Universal PDF Studio\\nCSV,TXT,Markdown"], "notes.txt", { type: "text/plain" })]);
assert.equal(textOutput[0].name, "notes.pdf");
assert.equal(await readPages(textOutput[0]), 1);
const csvOutput = await processFiles("csv-to-pdf", [new File(["name,score\\nA,10"], "scores.csv", { type: "text/csv" })]);
assert.equal(csvOutput[0].name, "scores.pdf");
assert.equal(await readPages(csvOutput[0]), 1);
await assert.rejects(() => processFiles("text-to-pdf", [three]), /only TXT, Markdown or CSV/);

console.log("pdf-core self-test passed");
