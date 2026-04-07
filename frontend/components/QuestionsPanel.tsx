"use client";
import { useState } from "react";
import { GenerateQuestionsResponse, InterviewQuestion } from "../app/api";

type AppStep = "idle"|"uploading"|"uploaded"|"generating"|"done"|"error";
interface Props { step:AppStep; result:GenerateQuestionsResponse|null; numQuestions:number; }

const CAT:{[k:string]:{bg:string;color:string;border:string}} = {
  "Technical":     {bg:"rgba(108,99,255,0.1)",  color:"#6C63FF",  border:"rgba(108,99,255,0.3)"},
  "Behavioral":    {bg:"rgba(255,181,71,0.1)",  color:"#FFB547",  border:"rgba(255,181,71,0.3)"},
  "Project-Based": {bg:"rgba(0,214,143,0.1)",   color:"#00D68F",  border:"rgba(0,214,143,0.3)"},
  "Experience":    {bg:"rgba(255,107,138,0.1)", color:"#FF6B8A",  border:"rgba(255,107,138,0.3)"},
};
const DIFF:{[k:string]:string} = {
  easy:"#00D68F",medium:"#FFB547",hard:"#FF6B8A"
};

function QuestionCard({q,index}:{q:InterviewQuestion;index:number}) {
  const [hint, setHint] = useState(false);
  const [copied, setCopied] = useState(false);
  const cat = CAT[q.category] || CAT["Technical"];

  return (
    <div className="question-card" style={{borderRadius:12,border:"1px solid #1E1E2D",
      background:"#111118",overflow:"hidden"}}>
      <div style={{padding:"10px 14px",borderBottom:"1px solid rgba(30,30,45,0.6)",
        display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontFamily:"monospace",fontSize:11,color:"#5A5A7A",
            background:"#16161F",border:"1px solid #1E1E2D",borderRadius:4,
            padding:"1px 6px",minWidth:28,textAlign:"center"}}>
            {String(index+1).padStart(2,"0")}
          </span>
          <span style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1,
            padding:"2px 8px",borderRadius:20,border:`1px solid ${cat.border}`,
            background:cat.bg,color:cat.color}}>
            {q.category}
          </span>
          <span style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1,
            padding:"2px 8px",borderRadius:20,border:`1px solid ${DIFF[q.difficulty]}44`,
            background:`${DIFF[q.difficulty]}15`,color:DIFF[q.difficulty]}}>
            {q.difficulty}
          </span>
        </div>
        <button onClick={()=>{navigator.clipboard.writeText(q.question);setCopied(true);setTimeout(()=>setCopied(false),1500);}}
          style={{background:"none",border:"none",cursor:"pointer",
            color:copied?"#00D68F":"#5A5A7A",fontSize:12,padding:"2px 6px"}}>
          {copied?"✓ Copied":"Copy"}
        </button>
      </div>
      <div style={{padding:"12px 14px"}}>
        <p style={{color:"#E8E8F0",fontSize:13,lineHeight:1.6}}>{q.question}</p>
      </div>
      {q.hint&&(
        <div style={{padding:"0 14px 12px"}}>
          <button onClick={()=>setHint(!hint)}
            style={{background:"none",border:"none",cursor:"pointer",
              color:"#5A5A7A",fontSize:12,display:"flex",alignItems:"center",gap:4}}>
            {hint?"▴":"▾"} Interviewer hint
          </button>
          {hint&&(
            <div style={{marginTop:8,padding:"10px 12px",borderRadius:8,
              background:"#0A0A0F",border:"1px solid #1E1E2D"}}>
              <p style={{fontSize:12,color:"#9090B0",fontStyle:"italic",lineHeight:1.5}}>
                💡 {q.hint}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SkeletonCard({i}:{i:number}) {
  return (
    <div style={{borderRadius:12,border:"1px solid #1E1E2D",background:"#111118",overflow:"hidden",
      opacity:Math.max(0.3,1-i*0.07)}}>
      <div style={{padding:"10px 14px",borderBottom:"1px solid rgba(30,30,45,0.6)",
        display:"flex",gap:8}}>
        <div className="skeleton" style={{width:28,height:18,borderRadius:4}} />
        <div className="skeleton" style={{width:80,height:18,borderRadius:20}} />
        <div className="skeleton" style={{width:60,height:18,borderRadius:20}} />
      </div>
      <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:8}}>
        {[90,70,50].map((w,j)=><div key={j} className="skeleton"
          style={{height:10,borderRadius:4,width:`${w}%`}} />)}
      </div>
    </div>
  );
}

export default function QuestionsPanel({step,result,numQuestions}:Props) {
  const [copiedAll, setCopiedAll] = useState(false);

  const copyAll = () => {
    if(!result) return;
    const t = result.questions.map((q,i)=>`${i+1}. [${q.category}|${q.difficulty}] ${q.question}`).join("\n\n");
    navigator.clipboard.writeText(t);
    setCopiedAll(true); setTimeout(()=>setCopiedAll(false),2000);
  };

  const stats = result ? Object.entries(
    result.questions.reduce((a:{[k:string]:number},q)=>{a[q.category]=(a[q.category]||0)+1;return a},{})
  ) : [];

  return (
    <div style={{borderRadius:16,border:"1px solid #1E1E2D",background:"#111118",overflow:"hidden"}}>
      <div style={{padding:"14px 20px",borderBottom:"1px solid #1E1E2D",
        display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:16}}>✨</span>
          <span style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
            color:"#E8E8F0",fontSize:14}}>Interview Questions</span>
          {result&&<span style={{fontSize:10,fontWeight:700,color:"#6C63FF",
            background:"rgba(108,99,255,0.1)",border:"1px solid rgba(108,99,255,0.3)",
            borderRadius:20,padding:"2px 8px"}}>{result.total_questions} generated</span>}
        </div>
        {result&&(
          <button onClick={copyAll}
            style={{fontSize:12,color:copiedAll?"#00D68F":"#9090B0",padding:"5px 10px",
              borderRadius:8,border:"1px solid #1E1E2D",background:"#16161F",cursor:"pointer"}}>
            {copiedAll?"✓ Copied!":"Copy All"}
          </button>
        )}
      </div>

      {stats.length>0&&(
        <div style={{padding:"10px 20px",borderBottom:"1px solid rgba(30,30,45,0.6)",
          display:"flex",flexWrap:"wrap",gap:6}}>
          {stats.map(([cat,cnt])=>{
            const c=CAT[cat]||CAT["Technical"];
            return <span key={cat} style={{fontSize:10,padding:"2px 8px",borderRadius:20,
              border:`1px solid ${c.border}`,background:c.bg,color:c.color}}>{cnt} {cat}</span>;
          })}
        </div>
      )}

      <div style={{padding:16,overflowY:"auto",maxHeight:"calc(100vh - 260px)",minHeight:300,display:"flex",flexDirection:"column",gap:10}}>
        {(step==="idle"||step==="uploading"||step==="uploaded")&&(
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
            height:250,gap:16,color:"#5A5A7A"}}>
            <div style={{width:52,height:52,borderRadius:14,background:"#16161F",
              border:"1px solid #1E1E2D",display:"flex",alignItems:"center",
              justifyContent:"center",fontSize:24}}>🧠</div>
            <div style={{textAlign:"center"}}>
              <div style={{fontFamily:"'Clash Display',sans-serif",fontWeight:600,
                color:"#9090B0",fontSize:14}}>Questions will appear here</div>
              <div style={{fontSize:12,marginTop:4}}>Upload a resume and click Generate</div>
            </div>
          </div>
        )}
        {step==="generating"&&(
          <>
            <div className="ai-thinking" style={{display:"flex",alignItems:"center",gap:10,
              padding:"10px 14px",borderRadius:10,background:"rgba(108,99,255,0.05)",
              border:"1px solid rgba(108,99,255,0.2)",marginBottom:4}}>
              <div style={{display:"flex",gap:4}}>
                {[0,150,300].map(d=><span key={d} style={{width:6,height:6,borderRadius:"50%",
                  background:"#6C63FF",display:"inline-block",
                  animation:"bounce 1s infinite",animationDelay:`${d}ms`}} />)}
              </div>
              <span style={{fontSize:12,color:"#6C63FF"}}>AI analyzing your resume...</span>
            </div>
            {Array.from({length:numQuestions}).map((_,i)=><SkeletonCard key={i} i={i} />)}
            <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`}</style>
          </>
        )}
        {result&&result.questions.map((q,i)=><QuestionCard key={i} q={q} index={i} />)}
        {result&&(
          <div style={{textAlign:"center",fontSize:11,color:"#5A5A7A",paddingTop:8}}>
            Powered by Google Gemini · {new Date(result.generated_at).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}