import { useEffect, useState } from "react";
import { Outlet, useParams, useLocation } from "react-router-dom";
import { InvestigationProvider } from "../context/InvestigationContext";
import { fetchInvestigation } from "../api";

export default function InvestigationShell() {
  const { id } = useParams();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    setLoadError(null);
    const fromNav = location.state?.result;
    if (fromNav?.id === id) {
      setData(fromNav);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const row = await fetchInvestigation(id);
        if (!cancelled) setData(row);
      } catch (e) {
        if (!cancelled) setLoadError(e.response?.data?.detail || e.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, location.state?.result]);

  const value = { data, loadError, id, setData };

  return (
    <InvestigationProvider value={value}>
      <Outlet />
    </InvestigationProvider>
  );
}
