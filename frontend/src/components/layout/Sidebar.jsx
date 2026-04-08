import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Share2,
  Mail,
  Globe2,
  ImageIcon,
  FileText,
  Radar,
  Sparkles,
  Home,
  X,
} from "lucide-react";
import { useMemo, useEffect } from "react";
import { useShell } from "../../context/ShellContext";

const topNav = [
  { key: "home", to: "/dashboard", label: "Dashboard", icon: Home, end: true },
  { key: "new", to: "/", label: "New investigation", icon: Sparkles, end: true },
];

const caseNav = [
  { key: "overview", path: "", label: "Case overview", icon: LayoutDashboard },
  { key: "social", path: "social", label: "Social Intelligence", icon: Share2 },
  { key: "email", path: "email", label: "Email Intelligence", icon: Mail },
  { key: "ip", path: "ip", label: "IP Intelligence", icon: Radar },
  { key: "domain", path: "domain", label: "Domain Intelligence", icon: Globe2 },
  { key: "image", path: "image", label: "Image Analysis", icon: ImageIcon },
  { key: "report", path: "report", label: "Reports", icon: FileText },
];

function investigationIdFromPath(pathname) {
  const m = pathname.match(/^\/investigation\/([^/]+)/);
  return m ? m[1] : null;
}

function navClass(isActive) {
  return [
    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200",
    isActive
      ? "bg-brand-primary/10 text-brand-primary shadow-sm"
      : "text-ink-secondary hover:bg-gray-100 hover:text-ink",
  ].join(" ");
}

export default function Sidebar() {
  const location = useLocation();
  const invId = investigationIdFromPath(location.pathname);
  const { sidebarOpen, closeSidebar } = useShell();

  useEffect(() => {
    closeSidebar();
  }, [location.pathname, closeSidebar]);

  const caseItems = useMemo(() => {
    if (!invId) {
      return caseNav.map((item) => ({ ...item, to: null, disabled: true }));
    }
    return caseNav.map((item) => ({
      ...item,
      to: item.path === "" ? `/investigation/${invId}` : `/investigation/${invId}/${item.path}`,
      disabled: false,
    }));
  }, [invId]);

  const sidebarInner = (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-gray-100 px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary text-sm font-bold text-white shadow-md">
          IF
        </div>
        <div className="min-w-0">
          <h1 className="font-display truncate text-base font-semibold text-ink">IntelFusion</h1>
          <p className="truncate text-xs text-ink-secondary">OSINT platform</p>
        </div>
        <button
          type="button"
          onClick={closeSidebar}
          className="ml-auto rounded-lg p-2 text-ink-secondary hover:bg-gray-100 md:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-ink-secondary">Workspace</p>
        {topNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.key} to={item.to} end={item.end} className={({ isActive }) => navClass(isActive)}>
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="my-4 border-t border-gray-100" />

        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-ink-secondary">Active case</p>
        {!invId && (
          <div className="mb-3 rounded-xl border border-gray-100 bg-surface-muted px-3 py-2.5 text-xs leading-relaxed text-ink-secondary">
            <Sparkles className="mb-1 inline h-3.5 w-3.5 text-brand-primary" />
            <span className="ml-1">Run a case to unlock module views.</span>
          </div>
        )}
        {caseItems.map((item) => {
          const Icon = item.icon;
          if (item.disabled || !item.to) {
            return (
              <div
                key={item.key}
                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted"
              >
                <Icon className="h-[18px] w-[18px] shrink-0 opacity-50" strokeWidth={1.75} />
                <span>{item.label}</span>
              </div>
            );
          }
          return (
            <NavLink key={item.key} to={item.to} end={item.path === ""} className={({ isActive }) => navClass(isActive)}>
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-gray-100 p-4 text-[11px] leading-relaxed text-ink-secondary">
        Public data only. Verify before operational use.
      </div>
    </>
  );

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-gray-900/40 transition-opacity md:hidden ${sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden={!sidebarOpen}
        onClick={closeSidebar}
      />

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-64 -translate-x-full flex-col border-r border-gray-200 bg-white shadow-card-md transition-transform duration-200 ease-out md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        ].join(" ")}
      >
        {sidebarInner}
      </aside>
    </>
  );
}
