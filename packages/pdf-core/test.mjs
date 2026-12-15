import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { unzipSync } from "fflate";
import { detectCategory, getOperations, processFiles, packageProcessedFiles } from "./src/index.ts";

const makePdf = async (count, name = "sample.pdf") => {
  const pdf = await PDFDocument.create();
  for (let i = 0; i < count; i++) pdf.addPage();
  return new File([await pdf.save()], name, { type: "application/pdf" });
};
const readPages = async file => (await PDFDocument.load(await file.blob.arrayBuffer())).getPageCount();

assert.equal(detectCategory({ name: "report.pdf" }), "pdf");
assert.equal(detectCategory({ name: "photo.jpeg" }), "image");
assert.equal(getOperations("pdf").some(op => op.id === "extract"), true);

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
assert.deepEqual(await Promise.all(split.map(async item => (await PDFDocument.load(await item.blob.arrayBuffer())).getPageCount())), [1, 1, 1]);

const extracted = await processFiles("extract", [three], { pages: [1, 3] });
assert.equal(await readPages(extracted[0]), 2);
const removed = await processFiles("remove-pages", [three], { pages: [2] });
assert.equal(await readPages(removed[0]), 2);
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
const merged = await processFiles("merge", [await makePdf(1, "a.pdf"), await makePdf(2, "b.pdf")]);
assert.equal(await readPages(merged[0]), 3);
const numbered = await processFiles("page-numbers", [three]);
assert.equal(await readPages(numbered[0]), 3);
const watermarked = await processFiles("watermark", [three], { text: "TEST" });
assert.equal(await readPages(watermarked[0]), 3);

console.log("pdf-core self-test passed");
