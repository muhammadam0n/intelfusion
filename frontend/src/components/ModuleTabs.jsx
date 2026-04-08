import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Share2,
  Mail,
  Radar,
  Globe2,
  ImageIcon,
  FileText,
} from "lucide-react";

function investigationIdFromPath(pathname) {
  const m = pathname.match(/^\/investigation\/([^/]+)/);
  return m ? m[1] : null;
}

const tabs = [
  { path: "", label: "Overview", icon: LayoutDashboard },
  { path: "social", label: "Social", icon: Share2 },
  { path: "email", label: "Email", icon: Mail },
  { path: "ip", label: "IP", icon: Radar },
  { path: "domain", label: "Domain", icon: Globe2 },
  { path: "image", label: "Image", icon: ImageIcon },
  { path: "report", label: "Reports", icon: FileText },
];

export default function ModuleTabs() {
  const location = useLocation();
  const id = investigationIdFromPath(location.pathname);
  if (!id) return null;

  return (
    <div className="border-b border-gray-200 bg-white md:hidden">
      <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6 lg:px-8">
        <div className="scrollbar-hide flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const to = t.path === "" ? `/investigation/${id}` : `/investigation/${id}/${t.path}`;
            return (
              <NavLink
                key={t.path || "overview"}
                to={to}
                end={t.path === ""}
                className={({ isActive }) =>
                  [
                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors",
                    isActive
                      ? "bg-brand-primary/10 text-brand-primary"
                      : "text-ink-secondary hover:bg-gray-100 hover:text-ink",
                  ].join(" ")
                }
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t.label}
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
