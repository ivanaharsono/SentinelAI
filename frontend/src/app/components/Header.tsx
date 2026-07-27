import { Activity, Cpu, Zap } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-[#E2E8F0] bg-white px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center">
                <span className="text-white text-sm">S</span>
              </div>
              <h1 className="text-[#0F172A] tracking-tight">
                SentinelAI
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F1F5F9] text-sm">
            <Cpu className="w-4 h-4 text-[#64748B]" />
            <span className="text-[#0F172A]">Llama 3.3</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F0FDF4] text-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
            <span className="text-[#0F172A]">Active</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#F1F5F9] text-sm">
            <Zap className="w-4 h-4 text-[#64748B]" />
            <span className="text-[#64748B]">127ms</span>
          </div>
        </div>
      </div>
    </header>
  );
}
