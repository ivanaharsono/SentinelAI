import { useState, useRef, useEffect } from "react";
import { Shield } from "lucide-react";
import { Header } from "./components/Header";
import { ThreatMessage, ThreatLevel } from "./components/ThreatMessage";
import { UserMessage } from "./components/UserMessage";
import { InputZone } from "./components/InputZone";
import { LoadingIndicator } from "./components/LoadingIndicator";
import { TelemetrySidebar } from "./components/TelemetrySidebar";

interface Message {
  id: string;
  type: "user" | "threat";
  payload: string;
  timestamp: string;
  threatLevel?: ThreatLevel;
  attackType?: string;
  confidence?: number;
  details?: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (payload: string) => {
    // 1. Gembok Anti-Spam
    if (isAnalyzing) return;

    const uniqueId = Date.now().toString() + Math.random().toString(36).substr(2, 9);

    const userMessage: Message = {
      id: uniqueId,
      type: "user",
      payload,
      timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsAnalyzing(true);

    try {
      const response = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: payload,
          session_id: "SESSION-" + Date.now(),
        }),
      });

      if (!response.ok) {
        throw new Error("Backend tidak merespon");
      }

      const data = await response.json();
      const assessmentText = data.assessment || "";

      // 2. Tentukan Warna UI
      let mappedThreatLevel: ThreatLevel = "safe";
      if (assessmentText.includes("🔴") || assessmentText.includes("CRITICAL")) mappedThreatLevel = "critical";
      else if (assessmentText.includes("🟠") || assessmentText.includes("HIGH")) mappedThreatLevel = "high";
      else if (assessmentText.includes("🟡") || assessmentText.includes("MEDIUM")) mappedThreatLevel = "medium";
      else if (assessmentText.includes("🟢") || assessmentText.includes("LOW")) mappedThreatLevel = "safe";

      // 3. Baca Angka Persentase Asli dari AI (Kalau AI lupa ngasih, default ke 90)
      const confidenceMatch = assessmentText.match(/CONFIDENCE:\s*(\d+)/i);
      const realConfidence = confidenceMatch ? parseInt(confidenceMatch[1], 10) : 90;

      // 4. Ambil Tipe Serangan dan Hapus Longdash (—) jadi strip biasa (-)
      const attackTypeMatch = assessmentText.match(/ATTACK VECTOR:\s*(.*?)(?=\n|$)/i);
      const attackType = attackTypeMatch ? attackTypeMatch[1].replace(/—/g, '-').trim() : "AI Security Analysis";

      // 5. Bersihkan Teks AI biar nggak dobel dengan judul di UI Figma lo
      const cleanDetails = assessmentText
        .replace(/THREAT LEVEL:.*?(?=\n|$)/i, '')
        .replace(/CONFIDENCE:.*?(?=\n|$)/i, '')
        .replace(/ATTACK VECTOR:.*?(?=\n|$)/i, '')
        .trim();

      const threatMessage: Message = {
        id: uniqueId + "-AI",
        type: "threat",
        payload,
        timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
        threatLevel: mappedThreatLevel,
        attackType: attackType,
        confidence: realConfidence,
        details: cleanDetails,
      };

      setMessages((prev) => [...prev, threatMessage]);
    } catch (error) {
      console.error("Gagal konek ke backend:", error);
      const errorMessage: Message = {
        id: uniqueId + "-ERR",
        type: "threat",
        payload,
        timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
        threatLevel: "medium",
        attackType: "Connection Error",
        confidence: 0,
        details: "Gagal terhubung ke AI Engine. Pastikan backend FastAPI (uvicorn main:app) sudah berjalan di port 8000 dan CORS sudah diizinkan.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC]">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-5xl mx-auto space-y-6">
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#EEF2FF] border border-[#C7D2FE]">
                      <Shield className="w-8 h-8 text-[#4F46E5]" />
                    </div>
                    <div>
                      <h2 className="text-xl text-[#0F172A] mb-2">
                        AI Cybersecurity Command Center
                      </h2>
                      <p className="text-sm text-[#64748B]">
                        Enter a payload below to begin threat analysis
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <div key={message.id}>
                  {message.type === "user" ? (
                    <UserMessage payload={message.payload} timestamp={message.timestamp} />
                  ) : (
                    <ThreatMessage
                      payload={message.payload}
                      threatLevel={message.threatLevel!}
                      attackType={message.attackType!}
                      confidence={message.confidence!}
                      details={message.details!}
                      timestamp={message.timestamp}
                    />
                  )}
                </div>
              ))}

              {isAnalyzing && <LoadingIndicator />}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <InputZone onSubmit={handleSubmit} isAnalyzing={isAnalyzing} />
        </div>

        <TelemetrySidebar />
      </div>
    </div>
  );
}