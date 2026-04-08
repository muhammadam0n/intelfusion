import { useState } from "react";
import { motion } from "framer-motion";
import { FileDown, FileText, Tag, Loader2 } from "lucide-react";
import { downloadPdfReport } from "../api";
import { useInvestigation } from "../context/InvestigationContext";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import Spinner from "./ui/Spinner";

export default function ReportView() {
  const { data, loadError, id } = useInvestigation();
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfErr, setPdfErr] = useState(null);
  const agg = data?.aggregated;
  const summ = agg?.summary;

  const handlePdf = async () => {
    setPdfErr(null);
    setPdfLoading(true);
    try {
      await downloadPdfReport(id);
    } catch (e) {
      setPdfErr(e.message || "Download failed");
    } finally {
      setPdfLoading(false);
    }
  };

  if (loadError && !data) {
    return (
      <Card className="mx-auto max-w-2xl">
        <p className="text-sm text-red-800" role="alert">
          Could not load: {loadError}
        </p>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center py-16">
        <Spinner className="h-10 w-10" />
        <p className="mt-4 text-sm text-ink-secondary">Preparing report…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl pb-10">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary text-white shadow-md">
          <FileText className="h-7 w-7" strokeWidth={1.5} />
        </div>
        <h2 className="font-display text-2xl font-bold text-ink">Investigation report</h2>
        <p className="mt-2 font-mono text-xs text-brand-primary">{id}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}>
        <Card className="space-y-8">
          <section>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-secondary">Summary</h3>
            <p className="text-sm leading-relaxed text-ink">
              This case contains{" "}
              <span className="text-gradient-brand text-base">{summ?.total_items ?? 0}</span> normalized intelligence items across
              modules.
            </p>
          </section>

          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-secondary">Module coverage</h3>
            <ul className="space-y-2">
              {summ?.module_counts &&
                Object.entries(summ.module_counts).map(([k, v]) => (
                  <li
                    key={k}
                    className="flex items-center justify-between rounded-xl border border-gray-100 bg-surface-muted px-4 py-2.5 text-sm"
                  >
                    <span className="font-medium capitalize text-ink">{k}</span>
                    <span className="font-mono text-ink-secondary">{v}</span>
                  </li>
                ))}
            </ul>
          </section>

          <section>
            <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <Tag className="h-4 w-4 text-brand-primary" strokeWidth={1.75} />
              Source tags
            </h3>
            <div className="flex flex-wrap gap-2">
              {(summ?.sources || []).slice(0, 48).map((s) => (
                <span
                  key={s}
                  className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-ink-secondary"
                >
                  {s}
                </span>
              ))}
            </div>
          </section>

          <div className="flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center">
            {pdfErr && (
              <p className="w-full text-sm text-red-700" role="alert">
                {pdfErr}
              </p>
            )}
            <Button type="button" onClick={handlePdf} disabled={pdfLoading} className="w-full sm:w-auto">
              {pdfLoading ? <Loader2 className="h-5 w-5 animate-spin" strokeWidth={1.75} /> : <FileDown className="h-5 w-5" strokeWidth={1.75} />}
              Download PDF
            </Button>
            <p className="flex-1 text-xs leading-relaxed text-ink-secondary">
              Generated with ReportLab. Includes targets, summary tables, and per-module findings.
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
