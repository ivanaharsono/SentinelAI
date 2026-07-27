import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { Shield, TrendingUp } from "lucide-react";

const mockData = [
  { id: "slot-0", hour: "00:00", attacks: 12 },
  { id: "slot-1", hour: "04:00", attacks: 8 },
  { id: "slot-2", hour: "08:00", attacks: 24 },
  { id: "slot-3", hour: "12:00", attacks: 45 },
  { id: "slot-4", hour: "16:00", attacks: 38 },
  { id: "slot-5", hour: "20:00", attacks: 19 },
];

const blockedIPs = [
  { ip: "192.168.1.100", count: 47, threat: "critical" },
  { ip: "10.0.0.23", count: 34, threat: "high" },
  { ip: "172.16.0.45", count: 18, threat: "medium" },
  { ip: "203.0.113.0", count: 12, threat: "low" },
];

export function TelemetrySidebar() {
  return (
    <div className="w-80 border-l border-[#E2E8F0] bg-[#F8FAFC] p-4 overflow-y-auto">
      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#4F46E5]" />
            <h3 className="text-sm text-[#0F172A]">Attack Frequency</h3>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 shadow-sm">
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={mockData}>
                <XAxis
                  dataKey="hour"
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={{ stroke: "#E2E8F0" }}
                />
                <YAxis
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={{ stroke: "#E2E8F0" }}
                />
                <Bar dataKey="attacks" radius={[4, 4, 0, 0]}>
                  {mockData.map((entry) => (
                    <Cell
                      key={entry.id}
                      fill={entry.attacks > 30 ? "#DC2626" : "#4F46E5"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-4 h-4 text-[#DC2626]" />
            <h3 className="text-sm text-[#0F172A]">Blocked IPs</h3>
          </div>
          <div className="space-y-2">
            {blockedIPs.map((item) => {
              const threatColors = {
                critical: "#DC2626",
                high: "#F59E0B",
                medium: "#EAB308",
                low: "#10B981",
              };
              return (
                <div
                  key={item.ip}
                  className="bg-white border border-[#E2E8F0] rounded-lg p-3 hover:border-[#4F46E5] transition-colors duration-200 shadow-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <code className="text-xs font-mono text-[#0F172A]">
                      {item.ip}
                    </code>
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: threatColors[item.threat as keyof typeof threatColors],
                      }}
                    />
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {item.count} attempts blocked
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-[#EEF2FF] border border-[#C7D2FE] rounded-lg p-4 shadow-sm">
          <div className="text-xs text-[#4F46E5] mb-1">Total Blocked Today</div>
          <div className="text-2xl text-[#0F172A]">1,247</div>
        </div>
      </div>
    </div>
  );
}
