import { Search, Bell, LogOut, UserCircle, Menu } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useShell } from "../context/ShellContext";

function investigationIdFromPath(pathname) {
  const m = pathname.match(/^\/investigation\/([^/]+)/);
  return m ? m[1] : null;
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toggleSidebar } = useShell();
  const id = investigationIdFromPath(location.pathname);

  const title =
    location.pathname === "/"
      ? "New investigation"
      : location.pathname === "/dashboard"
        ? "Dashboard"
        : location.pathname === "/profile"
          ? "Profile"
          : id
            ? "Case workspace"
            : "IntelFusion";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <motion.header
      initial={{ y: -6, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 shadow-nav backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            className="rounded-lg p-2 text-ink-secondary hover:bg-gray-100 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" strokeWidth={1.75} />
          </button>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">{title}</p>
            {id && (
              <p className="mt-0.5 truncate font-mono text-xs text-brand-primary" title={id}>
                {id.slice(0, 8)}…{id.slice(-4)}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <div className="relative min-w-[160px] flex-1 sm:max-w-xs sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.75} />
            <input
              type="search"
              placeholder="Search findings…"
              className="input-field w-full py-2 pl-9 pr-3 text-sm"
              readOnly
              title="Preview — connect to filter later"
            />
          </div>

          <span className="hidden max-w-[140px] truncate text-sm font-medium text-ink-secondary lg:inline" title={user?.email}>
            {user?.name}
          </span>

          <Link
            to="/profile"
            className="rounded-xl border border-gray-200 bg-white p-2.5 text-ink-secondary transition-colors hover:border-gray-300 hover:bg-gray-50 hover:text-ink"
            title="Profile"
          >
            <UserCircle className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </Link>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="relative rounded-xl border border-gray-200 bg-white p-2.5 text-ink-secondary hover:bg-gray-50"
            aria-label="Notifications"
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-secondary ring-2 ring-white" />
          </motion.button>

          <motion.button
            type="button"
            onClick={handleLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-secondary !py-2 !text-xs"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
            Logout
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}
