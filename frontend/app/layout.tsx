import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "InterviewAI — AI-Powered Question Generator",
  description: "Upload your resume and get AI interview questions.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className="bg-[#0A0A0F] min-h-screen">
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#16161F",
              color: "#E8E8F0",
              border: "1px solid #1E1E2D",
              fontSize: "14px",
            },
            success: { iconTheme: { primary: "#00D68F", secondary: "#16161F" } },
            error: { iconTheme: { primary: "#FF6B8A", secondary: "#16161F" } },
          }}
        />
        {children}
      </body>
    </html>
  );
}