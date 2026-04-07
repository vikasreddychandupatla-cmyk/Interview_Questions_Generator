"use client";
import { useState, useCallback } from "react";
import toast from "react-hot-toast";
import { uploadResume, generateQuestions, GenerateQuestionsResponse } from "./api";
import ResumeUploader from "../components/ResumeUploader";
import SettingsPanel from "../components/SettingsPanel";
import QuestionsPanel from "../components/QuestionsPanel";
import Header from "../components/Header";

type AppStep = "idle"|"uploading"|"uploaded"|"generating"|"done"|"error";

export default function Home() {
  const [step, setStep] = useState<AppStep>("idle");
  const [resumeId, setResumeId] = useState<string|null>(null);
  const [resumeFilename, setResumeFilename] = useState("");
  const [resumeCharCount, setResumeCharCount] = useState(0);
  const [result, setResult] = useState<GenerateQuestionsResponse|null>(null);
  const [error, setError] = useState("");
  const [numQuestions, setNumQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState<"easy"|"medium"|"hard"|"mixed">("mixed");
  const [focusAreas, setFocusAreas] = useState<string[]>([]);

  const handleFileSelect = useCallback(async (file: File) => {
    setStep("uploading"); setError(""); setResult(null); setResumeId(null);
    try {
      const res = await uploadResume(file);
      setResumeId(res.resume_id);
      setResumeFilename(res.filename);
      setResumeCharCount(res.total_characters);
      setStep("uploaded");
      toast.success(`${res.total_characters.toLocaleString()} characters extracted!`);
    } catch (err: any) {
      setError(err.message); setStep("error");
      toast.error(err.message || "Upload failed");
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!resumeId) { toast.error("Upload a resume first."); return; }
    setStep("generating"); setError("");
    try {
      const res = await generateQuestions({
        resume_id: resumeId, num_questions: numQuestions,
        difficulty, focus_areas: focusAreas.length ? focusAreas : undefined,
      });
      setResult(res); setStep("done");
      toast.success(`${res.total_questions} questions generated!`);
    } catch (err: any) {
      setError(err.message); setStep("error");
      toast.error(err.message || "Generation failed");
    }
  }, [resumeId, numQuestions, difficulty, focusAreas]);

  const handleReset = useCallback(() => {
    setStep("idle"); setResumeId(null); setResumeFilename("");
    setResumeCharCount(0); setResult(null); setError("");
  }, []);

  return (
    <div className="min-h-screen bg-grid" style={{background:"#0A0A0F"}}>
      <div style={{position:"fixed",top:0,left:"50%",transform:"translateX(-50%)",
        width:600,height:300,background:"rgba(108,99,255,0.1)",borderRadius:"50%",
        filter:"blur(80px)",pointerEvents:"none"}} />
      <Header filename={resumeFilename} charCount={resumeCharCount} step={step} />
      <main style={{maxWidth:1280,margin:"0 auto",padding:"24px 16px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(380px,1fr))",gap:24,alignItems:"start"}}>
          <div style={{display:"flex",flexDirection:"column",gap:20}}>
            <ResumeUploader step={step} filename={resumeFilename}
              onFileSelect={handleFileSelect} onReset={handleReset} />
            <SettingsPanel numQuestions={numQuestions} difficulty={difficulty}
              focusAreas={focusAreas} onNumQuestionsChange={setNumQuestions}
              onDifficultyChange={setDifficulty} onFocusAreasChange={setFocusAreas}
              disabled={step==="uploading"||step==="generating"} />
            <button onClick={handleGenerate}
              disabled={step!=="uploaded" && step!=="done"}
              style={{
                width:"100%",padding:"14px 24px",borderRadius:12,
                fontFamily:"'Clash Display',sans-serif",fontWeight:600,fontSize:15,
                cursor: step==="uploaded"||step==="done" ? "pointer" : step==="generating" ? "wait" : "not-allowed",
                border: step==="generating" ? "1px solid rgba(108,99,255,0.3)" : "none",
                background: step==="generating" ? "rgba(108,99,255,0.2)"
                  : step==="uploaded"||step==="done" ? "#6C63FF" : "#16161F",
                color: step==="generating" ? "#6C63FF"
                  : step==="uploaded"||step==="done" ? "white" : "#5A5A7A",
                transition:"all .2s",
              }}>
              {step==="generating" ? "AI is analyzing your resume..." :
               step==="done" ? "✦ Regenerate Questions" : "✦ Generate Interview Questions"}
            </button>
            {step==="error" && error && (
              <div style={{padding:"12px 16px",borderRadius:12,
                background:"rgba(255,107,138,0.1)",border:"1px solid rgba(255,107,138,0.3)",
                color:"#FF6B8A",fontSize:14}}>
                <strong>Error: </strong>{error}
              </div>
            )}
          </div>
          <QuestionsPanel step={step} result={result} numQuestions={numQuestions} />
        </div>
      </main>
      <footer style={{textAlign:"center",padding:"32px 16px",
        color:"#5A5A7A",fontSize:12,borderTop:"1px solid #1E1E2D",marginTop:32}}>
        InterviewAI — Powered by Google Gemini + LangChain  | 
        <a href="http://localhost:8000/docs" target="_blank"
          style={{color:"#6C63FF",textDecoration:"none"}}>
          Swagger API Docs ↗
        </a>
      </footer>
    </div>
  );
}