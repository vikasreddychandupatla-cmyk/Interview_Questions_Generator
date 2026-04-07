"use client";
import { useState, useEffect } from "react";

type AppStep = "idle"|"uploading"|"uploaded"|"generating"|"done"|"error";
interface Props { filename: string; charCount: number; step: AppStep; }

const STEPS = ["Upload Resume","Generate Questions","Review & Export"];

export default function Header({ filename, charCount, step }: Props) {
  const [online, setOnline] = useState<boolean|null>(null);

  useEffect(() => {
    const check = async () => {
      try {
        const r = await fetch("http://localhost:8000/health",
          { signal: AbortSignal.timeout(3000) });
        setOnline(r.ok);
      } catch { setOnline(false); }
    };
    check();
    const id = setInterval(check, 15000);
    return () => clearInterval(id);
  }, []);

  const activeStep = step==="idle"||step==="uploading" ? 0
    : step==="uploaded"||step==="generating" ? 1 : 2;
  const completed = step==="uploaded"||step==="generating" ? [0]
    : step==="done" ? [0,1] : [];

  return (
    <header style={{
      position:"sticky",top:0,zIndex:50,
      borderBottom:"1px solid #1E1E2D",
      background:"rgba(10,10,15,0.85)",backdropFilter:"blur(20px)"
    }}>
      <div style={{maxWidth:1280,margin:"0 auto",padding:"0 16px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",height:60}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:32,height:32,borderRadius:8,
              background:"rgba(108,99,255,0.2)",border:"1px solid rgba(108,99,255,0.3)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>
              ⚡
            </div>
            <div>
              <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
                fontSize:15,color:"#E8E8F0",lineHeight:1}}>InterviewAI</div>
              <div style={{fontSize:11,color:"#5A5A7A",marginTop:2}}>AI Question Generator</div>
            </div>
          </div>

          <div style={{display:"flex",alignItems:"center",gap:16}}>
            {/* Steps */}
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              {STEPS.map((s,i) => {
                const done = completed.includes(i);
                const active = activeStep===i;
                return (
                  <div key={s} style={{display:"flex",alignItems:"center",gap:6}}>
                    <div style={{
                      width:22,height:22,borderRadius:"50%",
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:10,fontWeight:600,transition:"all .2s",
                      background: done?"rgba(0,214,143,0.15)":active?"rgba(108,99,255,0.15)":"#1E1E2D",
                      border: done?"1px solid rgba(0,214,143,0.4)":active?"1px solid rgba(108,99,255,0.4)":"1px solid #2A2A3D",
                      color: done?"#00D68F":active?"#6C63FF":"#5A5A7A",
                    }}>{done?"✓":i+1}</div>
                    <span style={{fontSize:11,display:"none",
                      color:done?"#00D68F":active?"#E8E8F0":"#5A5A7A"}}
                      className="sm:inline">{s}</span>
                    {i<2&&<div style={{width:20,height:1,
                      background:done?"rgba(0,214,143,0.3)":"#1E1E2D"}} />}
                  </div>
                );
              })}
            </div>

            {/* Backend status */}
            <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"#9090B0"}}>
              <span style={{
                width:7,height:7,borderRadius:"50%",display:"inline-block",
                background: online===null?"#FFB547":online?"#00D68F":"#FF6B8A",
              }} />
              {online===null?"Connecting...":online?"API Online":"API Offline"}
            </div>

            <a href="http://localhost:8000/docs" target="_blank"
              style={{fontSize:12,color:"#9090B0",textDecoration:"none",
                padding:"6px 12px",borderRadius:8,border:"1px solid #1E1E2D",
                background:"#111118"}}>
              Swagger ↗
            </a>
          </div>
        </div>

        {/* File info bar */}
        {filename && (
          <div style={{borderTop:"1px solid #1E1E2D",padding:"6px 0",
            display:"flex",alignItems:"center",gap:8,fontSize:12}}>
            <span style={{color:"#5A5A7A"}}>File:</span>
            <span style={{color:"#6C63FF",fontFamily:"monospace"}}>{filename}</span>
            {charCount>0&&<span style={{color:"#5A5A7A"}}>({charCount.toLocaleString()} chars)</span>}
          </div>
        )}
      </div>
    </header>
  );
}