import { Outlet } from "react-router-dom";
import { ShellProvider } from "../../context/ShellContext";
import Sidebar from "./Sidebar";
import Navbar from "../Navbar";
import ModuleTabs from "../ModuleTabs";

export default function AppLayout() {
  return (
    <ShellProvider>
      <div className="min-h-screen bg-surface-page">
        <Sidebar />
        <div className="flex min-h-screen flex-col md:pl-64">
          <Navbar />
          <ModuleTabs />
          <main className="flex-1 overflow-auto">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
              <Outlet />
            </div>
          </main>
          <footer className="border-t border-gray-200 bg-white py-4 text-center text-xs text-ink-secondary">
            IntelFusion uses publicly available data only. Always verify independently.
          </footer>
        </div>
      </div>
    </ShellProvider>
  );
}
