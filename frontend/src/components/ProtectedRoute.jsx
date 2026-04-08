import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Spinner from "./ui/Spinner";

export default function ProtectedRoute() {
  const { user, loading, token } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-page">
        <Spinner className="h-10 w-10" />
        <p className="text-sm text-ink-secondary">Checking session…</p>
      </div>
    );
  }

  if (!token || !user) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to={`/login?next=${encodeURIComponent(from)}`} replace state={{ from }} />;
  }

  return <Outlet />;
}
