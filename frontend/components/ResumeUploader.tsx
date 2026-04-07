"use client";
import { useCallback, useRef, useState } from "react";

type AppStep = "idle"|"uploading"|"uploaded"|"generating"|"done"|"error";
interface Props { step: AppStep; filename: string; onFileSelect:(f:File)=>void; onReset:()=>void; }

export default function ResumeUploader({ step, filename, onFileSelect, onReset }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) { alert("Please upload a PDF file."); return; }
    if (file.size > 10*1024*1024) { alert("File must be under 10MB."); return; }
    onFileSelect(file);
  }, [onFileSelect]);

  if (step === "uploading") return (
    <div style={{borderRadius:16,border:"1px solid rgba(108,99,255,0.3)",
      background:"#111118",padding:24}}>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:16,padding:"24px 0"}}>
        <div style={{position:"relative",width:56,height:56}}>
          <div style={{position:"absolute",inset:0,borderRadius:"50%",
            border:"2px solid rgba(108,99,255,0.2)"}} />
          <div style={{position:"absolute",inset:0,borderRadius:"50%",
            border:"2px solid transparent",borderTopColor:"#6C63FF",
            animation:"spin 1s linear infinite"}} />
          <div style={{position:"absolute",inset:6,borderRadius:"50%",
            background:"rgba(108,99,255,0.1)",display:"flex",
            alignItems:"center",justifyContent:"center",fontSize:20}}>📄</div>
        </div>
        <div style={{textAlign:"center"}}>
          <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
            color:"#E8E8F0",fontSize:15}}>Processing Resume</div>
          <div style={{color:"#9090B0",fontSize:13,marginTop:4}}>Extracting text...</div>
        </div>
        {[80,65,90,55].map((w,i)=><div key={i} className="skeleton"
          style={{height:8,borderRadius:4,width:`${w}%`}} />)}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (step==="uploaded"||step==="done"||step==="generating") return (
    <div style={{borderRadius:16,border:"1px solid rgba(0,214,143,0.3)",
      background:"#111118",overflow:"hidden"}}>
      <div style={{background:"rgba(0,214,143,0.1)",borderBottom:"1px solid rgba(0,214,143,0.2)",
        padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{display:"flex",alignItems:"center",gap:8,color:"#00D68F",
          fontSize:13,fontWeight:600}}>✓ Resume Processed</span>
        <button onClick={onReset} disabled={step==="generating"}
          style={{background:"none",border:"none",cursor:"pointer",
            color:"#5A5A7A",fontSize:18,lineHeight:1,opacity:step==="generating"?.3:1}}>×</button>
      </div>
      <div style={{padding:16,display:"flex",alignItems:"center",gap:12}}>
        <div style={{flexShrink:0,width:44,height:52,borderRadius:8,
          background:"rgba(108,99,255,0.1)",border:"1px solid rgba(108,99,255,0.2)",
          display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:22,position:"relative"}}>
          📄
          <span style={{position:"absolute",bottom:-4,right:-4,fontSize:8,fontWeight:700,
            background:"#6C63FF",color:"white",padding:"1px 4px",borderRadius:3}}>PDF</span>
        </div>
        <div>
          <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
            color:"#E8E8F0",fontSize:13}}>{filename}</div>
          <div style={{color:"#9090B0",fontSize:12,marginTop:2}}>Ready for generation</div>
        </div>
      </div>
      <div style={{padding:"0 16px 16px"}}>
        <button onClick={()=>inputRef.current?.click()} disabled={step==="generating"}
          style={{width:"100%",padding:"8px",borderRadius:8,border:"1px solid #1E1E2D",
            background:"none",color:"#9090B0",fontSize:12,cursor:"pointer"}}>
          Upload different resume
        </button>
      </div>
      <input ref={inputRef} type="file" accept=".pdf" style={{display:"none"}}
        onChange={e=>{const f=e.target.files?.[0];if(f)handleFile(f)}} />
    </div>
  );

  return (
    <div style={{borderRadius:16,border:"1px solid #1E1E2D",background:"#111118",overflow:"hidden"}}>
      <div style={{padding:"14px 20px",borderBottom:"1px solid #1E1E2D",
        display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
            color:"#E8E8F0",fontSize:14}}>Upload Resume</div>
          <div style={{color:"#9090B0",fontSize:12,marginTop:2}}>PDF only · max 10MB</div>
        </div>
        <span style={{fontSize:10,fontWeight:700,letterSpacing:2,textTransform:"uppercase",
          color:"#5A5A7A",background:"#16161F",border:"1px solid #1E1E2D",
          padding:"3px 8px",borderRadius:4}}>Step 1</span>
      </div>
      <div style={{margin:16}}>
        <div
          onDragOver={e=>{e.preventDefault();setDragging(true)}}
          onDragLeave={()=>setDragging(false)}
          onDrop={e=>{e.preventDefault();setDragging(false);const f=e.dataTransfer.files[0];if(f)handleFile(f)}}
          onClick={()=>inputRef.current?.click()}
          style={{
            borderRadius:12,border:`2px dashed ${dragging?"#6C63FF":step==="error"?"rgba(255,107,138,0.4)":"#2A2A3D"}`,
            padding:"40px 24px",display:"flex",flexDirection:"column",alignItems:"center",
            gap:16,cursor:"pointer",transition:"all .2s",
            background:dragging?"rgba(108,99,255,0.05)":step==="error"?"rgba(255,107,138,0.05)":"transparent",
          }}>
          <div style={{
            width:52,height:52,borderRadius:14,display:"flex",alignItems:"center",
            justifyContent:"center",fontSize:24,
            background:dragging?"rgba(108,99,255,0.15)":step==="error"?"rgba(255,107,138,0.1)":"#16161F",
            border:`1px solid ${dragging?"rgba(108,99,255,0.3)":step==="error"?"rgba(255,107,138,0.3)":"#1E1E2D"}`,
          }}>{step==="error"?"⚠️":"📤"}</div>
          <div style={{textAlign:"center"}}>
            <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
              color:"#E8E8F0",fontSize:14}}>
              {dragging?"Drop here!":step==="error"?"Try again":"Drag & drop resume"}
            </div>
            <div style={{color:"#9090B0",fontSize:13,marginTop:4}}>
              or <span style={{color:"#6C63FF"}}>click to browse</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{padding:"0 16px 16px"}}>
        <button onClick={()=>inputRef.current?.click()}
          style={{width:"100%",padding:"10px",borderRadius:10,
            border:"1px solid #1E1E2D",background:"#16161F",color:"#9090B0",
            fontFamily:"'Clash Display',sans-serif",fontWeight:600,fontSize:13,cursor:"pointer"}}>
          📤 Upload Resume
        </button>
      </div>
      <input ref={inputRef} type="file" accept=".pdf" style={{display:"none"}}
        onChange={e=>{const f=e.target.files?.[0];if(f)handleFile(f)}} />
    </div>
  );
}