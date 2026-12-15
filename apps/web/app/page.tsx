"use client";
import {useState} from "react";
import {detectCategory,getOperations,processFiles,type ProcessedFile} from "@ups/pdf-core";
function saveFiles(files:ProcessedFile[]){for(const file of files){const url=URL.createObjectURL(file.blob);const a=document.createElement("a");a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}
export default function Home(){
 const [files,setFiles]=useState<File[]>([]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 const category=files[0]?detectCategory(files[0]):null;const operations=category?getOperations(category):[];
 async function run(id:string){setBusy(true);setMessage("");try{const result=await processFiles(id,files);saveFiles(result);setMessage("Created "+result.length+" file(s).");}catch(e){setMessage(e instanceof Error?e.message:"Could not process these files.");}finally{setBusy(false);}}
 function add(list:FileList|null){if(list){setFiles(Array.from(list));setMessage("");}}
 return <main className="shell"><header><span className="brand"><b>∞</b> Universal PDF Studio</span><nav className="nav">All tools　 How it works　 Privacy</nav></header>
 <section className="hero"><div className="eyebrow">DOCUMENTS, HANDLED SIMPLY</div><h1>Everything you need to work with documents.</h1><p>Choose a file and get the tools that actually support its format.</p>
 <div className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.files);}}><strong>Drop files to get started</strong><p>PDF, JPG and PNG processing runs in your browser.</p><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e=>add(e.target.files)}/>{files.length>0&&<><p>{files.length} file(s) selected</p><ul>{files.map((f,i)=><li key={i}>{f.name} · {detectCategory(f).toUpperCase()}</li>)}</ul></>}</div></section>
 {category&&<><h2>Available {category.toUpperCase()} tools</h2><section className="tools">{operations.map(op=><button className="tool" key={op.id} disabled={busy} onClick={()=>run(op.id)}><b>{op.label}</b><small>{op.description}</small></button>)}</section></>}
 {message&&<p role="status">{message}</p>}{busy&&<p>Processing locally…</p>}
 <h2>What works today</h2><p>PDF merge, split into pages, rotate pages, and JPG/PNG to PDF. Files stay on this device.</p>
 <p style={{color:"#888",fontSize:12,marginTop:28}}>Other formats are detected but their conversion tools are not enabled until their processing engines are implemented and tested.</p></main>
}