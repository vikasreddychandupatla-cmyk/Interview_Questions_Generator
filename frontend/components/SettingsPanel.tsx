"use client";
import { useState } from "react";

type Difficulty = "easy"|"medium"|"hard"|"mixed";
interface Props {
  numQuestions:number; difficulty:Difficulty; focusAreas:string[];
  onNumQuestionsChange:(n:number)=>void; onDifficultyChange:(d:Difficulty)=>void;
  onFocusAreasChange:(a:string[])=>void; disabled:boolean;
}

const PRESETS = ["Python","JavaScript","React","System Design",
  "Data Structures","SQL","Machine Learning","AWS","Behavioral","Leadership"];

export default function SettingsPanel({
  numQuestions,difficulty,focusAreas,
  onNumQuestionsChange,onDifficultyChange,onFocusAreasChange,disabled
}:Props) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState("");

  const add = (a:string) => {
    const t = a.trim();
    if(t && !focusAreas.includes(t) && focusAreas.length<6)
      onFocusAreasChange([...focusAreas,t]);
    setCustom("");
  };

  const diffColors:{[k:string]:string} = {
    easy:"rgba(0,214,143,0.15)",medium:"rgba(255,181,71,0.15)",
    hard:"rgba(255,107,138,0.15)",mixed:"rgba(108,99,255,0.15)"
  };
  const diffText:{[k:string]:string} = {
    easy:"#00D68F",medium:"#FFB547",hard:"#FF6B8A",mixed:"#6C63FF"
  };

  return (
    <div style={{borderRadius:16,border:"1px solid #1E1E2D",background:"#111118",overflow:"hidden"}}>
      <button onClick={()=>setOpen(!open)} disabled={disabled}
        style={{width:"100%",padding:"14px 20px",borderBottom:open?"1px solid #1E1E2D":"none",
          display:"flex",alignItems:"center",justifyContent:"space-between",
          background:"none",border:"none",borderBottom:"1px solid #1E1E2D",cursor:"pointer"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:16}}>⚙️</span>
          <span style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
            color:"#E8E8F0",fontSize:14}}>Question Settings</span>
          <span style={{fontSize:11,color:"#9090B0",background:"#16161F",
            border:"1px solid #1E1E2D",borderRadius:20,padding:"2px 8px"}}>
            {numQuestions} q · {difficulty}
          </span>
        </div>
        <span style={{color:"#5A5A7A",transition:"transform .2s",
          display:"inline-block",transform:open?"rotate(180deg)":"none"}}>▾</span>
      </button>

      {open && <div style={{padding:20,display:"flex",flexDirection:"column",gap:20}}>
        {/* Slider */}
        <div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <span style={{fontSize:11,fontWeight:600,color:"#9090B0",
              textTransform:"uppercase",letterSpacing:1}}>Number of Questions</span>
            <span style={{fontFamily:"'Clash Display',sans-serif",fontWeight:700,
              color:"#6C63FF",fontSize:14}}>{numQuestions}</span>
          </div>
          <input type="range" min={3} max={25} value={numQuestions}
            onChange={e=>onNumQuestionsChange(+e.target.value)}
            disabled={disabled} style={{width:"100%",accentColor:"#6C63FF"}} />
          <div style={{display:"flex",justifyContent:"space-between",
            fontSize:10,color:"#5A5A7A",marginTop:4}}>
            <span>3</span><span>25</span>
          </div>
        </div>

        {/* Difficulty */}
        <div>
          <div style={{fontSize:11,fontWeight:600,color:"#9090B0",
            textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Difficulty</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {(["easy","medium","hard","mixed"] as Difficulty[]).map(d=>(
              <button key={d} onClick={()=>onDifficultyChange(d)}
                disabled={disabled}
                style={{padding:"6px 4px",borderRadius:8,fontSize:12,
                  fontFamily:"'Clash Display',sans-serif",fontWeight:600,cursor:"pointer",
                  border:`1px solid ${difficulty===d?diffText[d]+"66":"#1E1E2D"}`,
                  background:difficulty===d?diffColors[d]:"#16161F",
                  color:difficulty===d?diffText[d]:"#5A5A7A",
                  textTransform:"capitalize"}}>
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Focus areas */}
        <div>
          <div style={{fontSize:11,fontWeight:600,color:"#9090B0",
            textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>
            Focus Areas <span style={{fontWeight:400,textTransform:"none",fontSize:10,color:"#5A5A7A"}}>(optional, max 6)</span>
          </div>
          {focusAreas.length>0&&(
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
              {focusAreas.map(a=>(
                <span key={a} style={{display:"flex",alignItems:"center",gap:4,fontSize:12,
                  background:"rgba(108,99,255,0.1)",border:"1px solid rgba(108,99,255,0.3)",
                  color:"#6C63FF",padding:"2px 8px",borderRadius:20}}>
                  {a}
                  <button onClick={()=>onFocusAreasChange(focusAreas.filter(x=>x!==a))}
                    style={{background:"none",border:"none",cursor:"pointer",color:"#6C63FF",fontSize:14,lineHeight:1}}>×</button>
                </span>
              ))}
            </div>
          )}
          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
            {PRESETS.filter(p=>!focusAreas.includes(p)).slice(0,8).map(p=>(
              <button key={p} onClick={()=>add(p)}
                disabled={disabled||focusAreas.length>=6}
                style={{fontSize:11,color:"#9090B0",background:"#16161F",
                  border:"1px solid #1E1E2D",borderRadius:20,padding:"3px 10px",cursor:"pointer"}}>
                + {p}
              </button>
            ))}
          </div>
          <div style={{display:"flex",gap:8}}>
            <input value={custom} onChange={e=>setCustom(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&add(custom)}
              placeholder="Add custom topic..." disabled={disabled||focusAreas.length>=6}
              style={{flex:1,background:"#0A0A0F",border:"1px solid #1E1E2D",
                borderRadius:8,padding:"7px 12px",fontSize:12,color:"#E8E8F0",outline:"none"}} />
            <button onClick={()=>add(custom)}
              disabled={!custom.trim()||disabled||focusAreas.length>=6}
              style={{padding:"7px 12px",borderRadius:8,background:"rgba(108,99,255,0.15)",
                border:"1px solid rgba(108,99,255,0.3)",color:"#6C63FF",
                fontSize:16,cursor:"pointer"}}>+</button>
          </div>
        </div>
      </div>}
    </div>
  );
}