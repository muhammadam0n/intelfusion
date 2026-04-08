import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Shield } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-page px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <Link to="/login" className="inline-flex items-center gap-3 text-ink">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary text-white shadow-md">
            <Shield className="h-6 w-6" strokeWidth={1.5} />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">IntelFusion</span>
        </Link>
      </motion.div>
      <Outlet />
      <p className="mt-10 max-w-sm text-center text-xs leading-relaxed text-ink-secondary">
        JWT-secured sessions. Use a strong password. Public OSINT data only.
      </p>
    </div>
  );
}
