import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Clock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { fetchInvestigations } from "../api";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import Spinner from "../components/ui/Spinner";
import EmptyState from "../components/ui/EmptyState";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const list = await fetchInvestigations(20);
        if (!c) setItems(list);
      } catch {
        if (!c) setItems([]);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink lg:text-4xl">
          Hello,{" "}
          <span className="bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
            {user?.name || "analyst"}
          </span>
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Signed in as <span className="font-mono text-xs text-brand-primary">{user?.email}</span>. Start a new case or open a
          recent investigation.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary text-white shadow-md">
              <Sparkles className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">New investigation</h2>
              <p className="mt-1 text-sm text-ink-secondary">Run all OSINT modules against your targets.</p>
            </div>
          </div>
          <Button type="button" className="w-full sm:w-auto" onClick={() => navigate("/")}>
            Start
            <ArrowRight className="h-4 w-4" strokeWidth={2} />
          </Button>
        </Card>
      </motion.div>

      <Card>
        <h3 className="mb-6 flex items-center gap-2 font-display text-lg font-semibold text-ink">
          <Clock className="h-5 w-5 text-brand-primary" strokeWidth={1.75} />
          Recent cases
        </h3>
        {loading ? (
          <div className="flex flex-col items-center py-12">
            <Spinner className="h-9 w-9" />
            <p className="mt-3 text-sm text-ink-secondary">Loading investigations…</p>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No investigations yet"
            description="Run your first case from the card above. Completed cases will appear here."
          />
        ) : (
          <ul className="space-y-2">
            {items.map((row) => (
              <li key={row.id}>
                <Link
                  to={`/investigation/${row.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-surface-muted/50 px-4 py-3 text-sm transition-colors hover:border-brand-primary/30 hover:bg-white"
                >
                  <span className="truncate font-mono text-xs text-ink">{row.id}</span>
                  <span className="shrink-0 text-xs text-ink-secondary">{new Date(row.created_at).toLocaleString()}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
