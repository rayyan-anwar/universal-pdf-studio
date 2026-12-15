"use client";
import {useState} from "react";
import {detectCategory,getOperations,processFiles,type ProcessedFile,type ProcessOptions} from "@ups/pdf-core";
function saveFiles(files:ProcessedFile[]){for(const file of files){const url=URL.createObjectURL(file.blob);const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);}}
export default function Home(){
 const [files,setFiles]=useState<File[]>([]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [preview,setPreview]=useState("");
 const category=files[0]?detectCategory(files[0]):null;const operations=category?getOperations(category):[];
 function add(list:FileList|null){if(list){setFiles(Array.from(list));setMessage("");setPreview("");}}
 async function run(id:string){let options:ProcessOptions={};if(id==="extract"||id==="remove-pages"){const value=window.prompt("Enter page numbers, separated by commas (example: 1,3,5):");if(!value)return;options.pages=value.split(",").map(v=>Number(v.trim()));}if(id==="watermark"){options.text=window.prompt("Watermark text:","CONFIDENTIAL")??"CONFIDENTIAL";if(!options.text.trim())return;}if(id==="image-compress"){const value=window.prompt("JPEG quality from 35 to 92. Default 78:","78");if(value===null)return;options.quality=Number(value)/100;}if(id==="ocr-image"){options.text=window.prompt("OCR language code (eng or hin):","eng")||"eng";}
 setBusy(true);setMessage("");try{const result=await processFiles(id,files,options);saveFiles(result);setMessage("Created "+result.length+" file(s).");}catch(e){setMessage(e instanceof Error?e.message:"Could not process these files.");}finally{setBusy(false);}}
 function showPreview(){if(!files[0]||detectCategory(files[0])!=="pdf")return;setPreview(URL.createObjectURL(files[0]));}
 return <main className="shell"><header><span className="brand"><b>∞</b> Universal PDF Studio</span><nav className="nav">All tools　 How it works　 Privacy</nav></header>
 <section className="hero"><div className="eyebrow">DOCUMENTS, HANDLED SIMPLY</div><h1>Everything you need to work with documents.</h1><p>Choose a file and get the tools that actually support its format.</p>
 <div className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files);}}><strong>Drop files to get started</strong><p>PDF and image processing runs locally in your browser.</p><input type="file" multiple onChange={e=>add(e.target.files)}/>{files.length>0&&<><p>{files.length} file(s) selected</p><ul>{files.map((f,i)=><li key={i}>{f.name} · {detectCategory(f).toUpperCase()}</li>)}</ul></>}</div></section>
 {category&&<><h2>Available {category.toUpperCase()} tools</h2><section className="tools">{operations.map(op=><button className="tool" key={op.id} disabled={busy} onClick={()=>run(op.id)}><b>{op.label}</b><small>{op.description}</small></button>)}</section></>}
 {category==="pdf"&&<button className="tool" onClick={showPreview}>Preview PDF</button>}{preview&&<section><button onClick={()=>{URL.revokeObjectURL(preview);setPreview("");}}>Close preview</button><iframe title="PDF preview" src={preview} style={{width:"100%",height:650,border:"1px solid #ddd",borderRadius:16}}/></section>}
 {message&&<p role="status">{message}</p>}{busy&&<p>Processing locally…</p>}
 <h2>Local processing</h2><p>PDF merge, split, extract, remove pages, rotate, page numbering, watermark, structural optimization and JPG/PNG conversion or compression. Files are not uploaded.</p>
 <p style={{color:"#888",fontSize:12,marginTop:28}}>OCR, advanced PDF compression and Office conversion are not enabled yet. Structural optimization only returns a file when the rewritten PDF is smaller.</p></main>
}