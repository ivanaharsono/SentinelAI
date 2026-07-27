import { Shield, AlertTriangle, AlertCircle, CheckCircle2, Info } from "lucide-react";

export type ThreatLevel = "critical" | "high" | "medium" | "low" | "safe";

interface ThreatMessageProps {
  payload: string;
  threatLevel: ThreatLevel;
  attackType: string;
  confidence: number;
  details: string;
  timestamp: string;
}

const threatConfig = {
  critical: {
    color: "#DC2626", // Red
    bgColor: "#FEF2F2",
    borderColor: "#FECACA",
    icon: AlertCircle,
    label: "Critical Threat",
  },
  high: {
    color: "#EA580C", // Orange-600 (Biar beda jauh sama Medium)
    bgColor: "#FFF7ED", // Orange-50
    borderColor: "#FED7AA", // Orange-200
    icon: AlertTriangle,
    label: "High Risk",
  },
  medium: {
    color: "#EAB308", // Yellow
    bgColor: "#FEFCE8",
    borderColor: "#FEF08A",
    icon: Info,
    label: "Moderate Risk",
  },
  low: {
    color: "#10B981", // Emerald
    bgColor: "#F0FDF4",
    borderColor: "#BBF7D0",
    icon: Shield,
    label: "Low Risk",
  },
  safe: {
    color: "#06B6D4", // Cyan
    bgColor: "#ECFEFF",
    borderColor: "#A5F3FC",
    icon: CheckCircle2,
    label: "Safe",
  },
};

export function ThreatMessage({
  payload,
  threatLevel,
  attackType,
  confidence,
  details,
  timestamp,
}: ThreatMessageProps) {
  const config = threatConfig[threatLevel];
  const Icon = config.icon;

  return (
    <div className="space-y-3">
      <div
        className="p-4 rounded-lg border shadow-sm"
        style={{
          backgroundColor: config.bgColor,
          borderColor: config.borderColor,
        }}
      >
        <div className="flex items-start gap-3">
          <Icon
            className="w-5 h-5 mt-0.5 flex-shrink-0"
            style={{ color: config.color }}
          />
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <span
                className="text-sm font-medium"
                style={{ color: config.color }}
              >
                {config.label}
              </span>
              <span className="text-xs text-[#64748B]">
                {timestamp}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-sm text-[#64748B]">Attack Type:</span>
                <span className="text-sm text-[#0F172A]">{attackType}</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-sm text-[#64748B]">Confidence:</span>
                <span className="text-sm text-[#0F172A]">{confidence}%</span>
              </div>
            </div>

            {/* Tambahan whitespace-pre-wrap biar teks AI rapi berparagraf */}
            <p className="text-sm text-[#0F172A] leading-relaxed whitespace-pre-wrap">{details}</p>
          </div>
        </div>
      </div>

      <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3">
        <div className="text-xs text-[#64748B] mb-2">Payload</div>
        <code className="text-sm font-mono text-[#0F172A] break-all block">
          {payload}
        </code>
      </div>
    </div>
  );
}