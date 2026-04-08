import { motion } from "framer-motion";
import { Share2, Mail, Radar, Globe2, ImageIcon, Layers } from "lucide-react";

const MODULE_META = {
  social: { label: "Social", icon: Share2, ring: "ring-violet-100 bg-violet-50/80" },
  email: { label: "Email", icon: Mail, ring: "ring-pink-100 bg-pink-50/80" },
  ip: { label: "IP / Net", icon: Radar, ring: "ring-purple-100 bg-purple-50/80" },
  domain: { label: "Domain", icon: Globe2, ring: "ring-indigo-100 bg-indigo-50/50" },
  image: { label: "Image", icon: ImageIcon, ring: "ring-fuchsia-100 bg-fuchsia-50/70" },
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } },
};

export default function DashboardCards({ summary }) {
  if (!summary?.module_counts) return null;
  const entries = Object.entries(summary.module_counts);
  const total = summary.total_items ?? 0;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5"
    >
      <motion.div
        variants={item}
        whileHover={{ y: -2 }}
        className="col-span-2 rounded-2xl border border-gray-100 bg-white p-6 shadow-card-md md:col-span-3 lg:col-span-5"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
          <Layers className="h-4 w-4 text-brand-primary" strokeWidth={1.75} />
          Total signals
        </div>
        <p className="mt-2 bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text font-display text-4xl font-bold text-transparent">
          {total}
        </p>
        <p className="mt-1 text-xs text-ink-secondary">Normalized rows across modules</p>
      </motion.div>

      {entries.map(([key, value]) => {
        const meta = MODULE_META[key] || { label: key, icon: Layers, ring: "ring-gray-100 bg-gray-50" };
        const Icon = meta.icon;
        return (
          <motion.div
            key={key}
            variants={item}
            whileHover={{ y: -2 }}
            className={`rounded-2xl border border-gray-100 p-4 shadow-card ring-1 ${meta.ring}`}
          >
            <Icon className="mb-3 h-5 w-5 text-brand-primary" strokeWidth={1.75} />
            <p className="font-display text-2xl font-bold text-ink">{value}</p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-secondary">{meta.label}</p>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
