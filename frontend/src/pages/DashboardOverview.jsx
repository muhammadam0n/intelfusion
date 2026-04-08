import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { useInvestigation } from "../context/InvestigationContext";
import DashboardCards from "../components/DashboardCards";
import { ModuleBarChart, StatusPieChart } from "../components/Charts";
import { Card } from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";

export default function DashboardOverview() {
  const { data, loadError, id } = useInvestigation();
  const aggregated = data?.aggregated;
  const input = data?.input;

  if (loadError && !data) {
    return (
      <Card className="mx-auto max-w-lg text-center">
        <p className="text-sm font-medium text-red-800" role="alert">
          {loadError}
        </p>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Spinner className="h-10 w-10" />
        <p className="mt-4 text-sm text-ink-secondary">Loading workspace…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <motion.h2
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-2xl font-bold text-ink lg:text-3xl"
          >
            Case overview
          </motion.h2>
          <p className="mt-1 text-sm text-ink-secondary">Aggregated OSINT snapshot</p>
        </div>
        <Link
          to={`/investigation/${id}/report`}
          className="btn-secondary w-full justify-center sm:w-auto"
        >
          <FileText className="h-4 w-4 text-brand-primary" strokeWidth={1.75} />
          Reports & PDF
        </Link>
      </div>

      {input && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="mb-8 grid gap-6 md:grid-cols-2">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-secondary">Targets</p>
              <ul className="space-y-2 text-sm text-ink">
                {Object.entries(input).map(([k, v]) =>
                  v ? (
                    <li key={k} className="flex gap-3">
                      <span className="w-24 shrink-0 text-ink-secondary">{k}</span>
                      <span className="break-all font-mono text-xs">{String(v)}</span>
                    </li>
                  ) : null
                )}
              </ul>
            </div>
            <p className="self-center text-sm leading-relaxed text-ink-secondary md:text-right">
              {aggregated?.summary?.total_items ?? 0} normalized items · tagged by source for traceability
            </p>
          </Card>
        </motion.div>
      )}

      <DashboardCards summary={aggregated?.summary} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ModuleBarChart moduleCounts={aggregated?.summary?.module_counts} />
        <StatusPieChart statusMix={aggregated?.charts?.status_mix} />
      </div>
    </div>
  );
}
