import { motion } from "framer-motion";
import { Github, MessageCircle, Shield } from "lucide-react";
import { Card, CardHeader } from "./ui/Card";
import { Table, THead, TH, TBody, TR, TD } from "./ui/Table";
import EmptyState from "./ui/EmptyState";
import { Inbox } from "lucide-react";

function platformIcon(source) {
  if (!source || typeof source !== "string") return null;
  const s = source.toLowerCase();
  if (s.includes("github")) return Github;
  if (s.includes("reddit")) return MessageCircle;
  if (s.includes("pwned") || s.includes("breach")) return Shield;
  return null;
}

function formatCell(v) {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object") return JSON.stringify(v).slice(0, 220);
  return String(v);
}

function Chip({ children, variant = "default" }) {
  const styles = {
    default: "border-gray-200 bg-gray-50 text-ink-secondary",
    ok: "border-emerald-100 bg-emerald-50 text-emerald-800",
    warn: "border-amber-100 bg-amber-50 text-amber-900",
    muted: "border-gray-100 bg-white text-ink-secondary",
  };
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[variant] || styles.default}`}
    >
      {children}
    </span>
  );
}

function statusVariant(status) {
  const st = String(status || "").toLowerCase();
  if (st === "ok" || st === "found" || st === "clean") return "ok";
  if (st === "error" || st === "invalid") return "warn";
  return "muted";
}

export default function DataTable({ title, subtitle, items }) {
  if (!items?.length) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card>
          <CardHeader title={title} description={subtitle || "Structured rows from this pipeline"} />
          <EmptyState
            icon={Inbox}
            title="No data found"
            description="This module did not return any rows for this investigation."
          />
        </Card>
      </motion.div>
    );
  }

  const keys = new Set();
  items.forEach((row) => {
    Object.keys(row || {}).forEach((k) => {
      if (k !== "module_tag") keys.add(k);
    });
  });
  const columns = Array.from(keys).filter((k) => k !== "items").slice(0, 8);

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
      <Card padding={false} className="overflow-hidden">
        <div className="border-b border-gray-100 px-6 py-4">
          <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
          {subtitle && <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>}
        </div>
        <div className="p-4 sm:p-6">
          <Table>
            <THead>
              <tr>
                {columns.map((c) => (
                  <TH key={c}>{c}</TH>
                ))}
              </tr>
            </THead>
            <TBody>
              {items.map((row, i) => (
                <TR key={i} zebra index={i}>
                  {columns.map((c) => {
                    const val = row[c];
                    if (c === "source") {
                      const PIcon = platformIcon(val);
                      return (
                        <TD key={c} className="max-w-[220px]">
                          <span className="inline-flex items-center gap-2">
                            {PIcon && <PIcon className="h-4 w-4 shrink-0 text-ink-secondary" strokeWidth={1.75} />}
                            <Chip>{formatCell(val)}</Chip>
                          </span>
                        </TD>
                      );
                    }
                    if (c === "status") {
                      return (
                        <TD key={c}>
                          <Chip variant={statusVariant(val)}>{formatCell(val)}</Chip>
                        </TD>
                      );
                    }
                    return (
                      <TD key={c} className="max-w-xs truncate text-ink" title={formatCell(val)}>
                        {formatCell(val)}
                      </TD>
                    );
                  })}
                </TR>
              ))}
            </TBody>
          </Table>
        </div>
      </Card>
    </motion.div>
  );
}
