import { useInvestigation } from "../context/InvestigationContext";
import DataTable from "../components/DataTable";
import ImageAnalysis from "../components/ImageAnalysis";
import { Card } from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";

const LABELS = {
  social: { title: "Social intelligence", subtitle: "Usernames, GitHub, Reddit, Sherlock (if installed)" },
  email: { title: "Email intelligence", subtitle: "Validation, breaches, DNS MX, optional tools" },
  ip: { title: "IP & network intelligence", subtitle: "Geolocation, ASN, optional Shodan / IPQS" },
  domain: { title: "Domain intelligence", subtitle: "WHOIS, certificate transparency, registry hints" },
  image: { title: "Image analysis", subtitle: null },
};

export default function ModuleIntelPage({ module }) {
  const { data, loadError } = useInvestigation();
  const modules = data?.modules || data?.aggregated?.modules;
  const items = modules?.[module]?.items || [];
  const input = data?.input;
  const meta = LABELS[module] || { title: module, subtitle: "" };

  if (loadError && !data) {
    return (
      <Card className="max-w-lg">
        <p className="text-sm text-red-800" role="alert">
          {loadError}
        </p>
      </Card>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center py-20">
        <Spinner className="h-10 w-10" />
        <p className="mt-4 text-sm text-ink-secondary">Loading module…</p>
      </div>
    );
  }

  if (module === "image") {
    return (
      <div>
        <h2 className="mb-6 font-display text-2xl font-bold text-ink">{meta.title}</h2>
        <ImageAnalysis items={items} input={input} />
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink">{meta.title}</h2>
      {meta.subtitle && <p className="mb-6 mt-1 text-sm text-ink-secondary">{meta.subtitle}</p>}
      <DataTable title="Results" subtitle="Structured rows from this pipeline" items={items} />
    </div>
  );
}
