import { Terminal } from "lucide-react";

interface UserMessageProps {
  payload: string;
  timestamp: string;
}

export function UserMessage({ payload, timestamp }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[80%] space-y-2">
        <div className="flex items-center justify-end gap-2">
          <span className="text-xs text-[#64748B]">{timestamp}</span>
          <Terminal className="w-4 h-4 text-[#4F46E5]" />
        </div>
        <div className="bg-[#EEF2FF] border border-[#C7D2FE] rounded-lg p-3 shadow-sm">
          <code className="text-sm font-mono text-[#0F172A] break-all block">
            {payload}
          </code>
        </div>
      </div>
    </div>
  );
}
