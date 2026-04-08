import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";
import { Card } from "./ui/Card";

const SERIES = ["#8B5CF6", "#EC4899", "#A78BFA", "#F472B6", "#7C3AED", "#9CA3AF"];

const tooltipStyle = {
  background: "rgba(255,255,255,0.98)",
  border: "1px solid #E5E7EB",
  borderRadius: 12,
  boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.08)",
};

export function ModuleBarChart({ moduleCounts }) {
  const data = Object.entries(moduleCounts || {}).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value,
  }));
  if (!data.length) return null;
  return (
    <Card className="h-80">
      <h3 className="font-display text-base font-semibold text-ink">Items per module</h3>
      <p className="mb-4 text-xs text-ink-secondary">Distribution across pipelines</p>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 8" stroke="#E5E7EB" vertical={false} />
            <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
            <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#111827", fontWeight: 600 }} />
            <Bar dataKey="value" radius={[8, 8, 4, 4]} fill="#8B5CF6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export function StatusPieChart({ statusMix }) {
  const data = Object.entries(statusMix || {}).map(([name, value]) => ({ name, value }));
  if (!data.length) return null;
  return (
    <Card className="h-80">
      <h3 className="font-display text-base font-semibold text-ink">Status mix</h3>
      <p className="mb-4 text-xs text-ink-secondary">Pipeline outcomes</p>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={76}
              paddingAngle={2}
              stroke="none"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={SERIES[i % SERIES.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#6B7280" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default ModuleBarChart;
