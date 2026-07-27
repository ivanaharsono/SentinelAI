import { Brain, Database, Shield } from "lucide-react";

export function LoadingIndicator() {
  return (
    <div className="flex justify-center py-6">
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex gap-3">
            <Brain className="w-5 h-5 text-[#4F46E5] animate-pulse" />
            <Database className="w-5 h-5 text-[#06B6D4] animate-pulse" style={{ animationDelay: "150ms" }} />
            <Shield className="w-5 h-5 text-[#10B981] animate-pulse" style={{ animationDelay: "300ms" }} />
          </div>
          <div className="space-y-1">
            <div className="text-sm text-[#0F172A]">Analyzing payload</div>
            <div className="text-xs text-[#64748B]">Scanning for vulnerabilities...</div>
          </div>
        </div>
        <div className="mt-4 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
          <div className="h-full bg-[#4F46E5] rounded-full animate-pulse" style={{ width: "60%" }} />
        </div>
      </div>
    </div>
  );
}
