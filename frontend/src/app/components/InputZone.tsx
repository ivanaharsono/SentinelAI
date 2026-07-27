import { useState } from "react";
import { Send, Loader2 } from "lucide-react";

interface InputZoneProps {
  onSubmit: (payload: string) => void;
  isAnalyzing: boolean;
}

const quickActions = [
  { label: "SQL Injection", value: "' OR '1'='1" },
  { label: "XSS Attack", value: "<script>alert('XSS')</script>" },
  { label: "Path Traversal", value: "../../etc/passwd" },
  { label: "Command Injection", value: "; ls -la" },
];

export function InputZone({ onSubmit, isAnalyzing }: InputZoneProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isAnalyzing) {
      onSubmit(input);
      setInput("");
    }
  };

  const handleQuickAction = (value: string) => {
    if (!isAnalyzing) {
      setInput(value);
    }
  };

  return (
    <div className="border-t border-[#E2E8F0] bg-white p-4">
      <div className="max-w-5xl mx-auto space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => handleQuickAction(action.value)}
              disabled={isAnalyzing}
              className="px-3 py-1.5 text-sm bg-[#F1F5F9] border border-[#E2E8F0] rounded-md text-[#0F172A] hover:bg-[#E2E8F0] transition-colors duration-200 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {action.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter payload to analyze..."
              disabled={isAnalyzing}
              className="flex-1 px-4 py-3 bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5] focus:border-transparent transition-all duration-200 disabled:opacity-50 disabled:bg-[#F8FAFC]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isAnalyzing}
              className="px-6 py-3 bg-[#4F46E5] text-white rounded-lg hover:bg-[#4338CA] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#4F46E5] flex items-center gap-2 shadow-sm"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Analyze</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
