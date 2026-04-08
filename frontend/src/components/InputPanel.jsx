import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { User, Mail, MapPin, Globe, ImagePlus, Loader2, Shield } from "lucide-react";
import { investigate } from "../api";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";

const TABS = [
  { id: "username", label: "Username", icon: User, field: "username", placeholder: "e.g. octocat", type: "text" },
  { id: "email", label: "Email", icon: Mail, field: "email", placeholder: "analyst@example.com", type: "email" },
  { id: "ip", label: "IP address", icon: MapPin, field: "ip", placeholder: "203.0.113.1", type: "text" },
  { id: "domain", label: "Domain", icon: Globe, field: "domain", placeholder: "example.com", type: "text" },
  { id: "image", label: "Image", icon: ImagePlus, field: null, placeholder: null, type: "file" },
];

export default function InputPanel() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("username");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ username: "", email: "", ip: "", domain: "" });
  const [file, setFile] = useState(null);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const fd = new FormData();
      if (form.username) fd.append("username", form.username);
      if (form.email) fd.append("email", form.email);
      if (form.ip) fd.append("ip", form.ip);
      if (form.domain) fd.append("domain", form.domain);
      if (file) fd.append("image", file);
      const data = await investigate(fd);
      navigate(`/investigation/${data.id}`, { state: { result: data } });
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const active = TABS.find((t) => t.id === activeTab);

  return (
    <div className="mx-auto max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-8 text-center"
      >
        <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary text-white shadow-md">
          <Shield className="h-7 w-7" strokeWidth={1.5} />
        </div>
        <h2 className="font-display text-3xl font-bold text-ink">New investigation</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
          All modules run in parallel. Use a tab to focus the primary identifier; add optional fields below.
        </p>
      </motion.div>

      <div className="mb-6 flex flex-wrap justify-center gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isOn = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={[
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200",
                isOn
                  ? "bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/20"
                  : "border border-gray-200 bg-white text-ink-secondary hover:border-gray-300 hover:text-ink",
              ].join(" ")}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              {t.label}
            </button>
          );
        })}
      </div>

      <Card>
        <form onSubmit={onSubmit} className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {activeTab === "image" ? (
                <div>
                  <label
                    htmlFor="if-image-upload"
                    className="flex min-h-[200px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-surface-muted transition-colors hover:border-brand-primary/40 hover:bg-white"
                  >
                    <ImagePlus className="mb-2 h-10 w-10 text-brand-primary" strokeWidth={1.25} />
                    <span className="text-sm font-medium text-ink">Drop or browse image</span>
                    <span className="mt-1 text-xs text-ink-secondary">EXIF and face analysis</span>
                  </label>
                  <input
                    id="if-image-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                  {file && (
                    <p className="mt-2 truncate px-2 text-center text-xs text-ink-secondary" title={file.name}>
                      Selected: {file.name}
                    </p>
                  )}
                </div>
              ) : (
                <div className="relative">
                  {active?.icon &&
                    (() => {
                      const FieldIcon = active.icon;
                      return (
                        <FieldIcon
                          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-primary/70"
                          strokeWidth={1.5}
                        />
                      );
                    })()}
                  <input
                    name={active.field}
                    type={active.type}
                    value={form[active.field]}
                    onChange={onChange}
                    placeholder={active.placeholder}
                    autoComplete="off"
                    className="input-field py-3.5 pl-11 text-base"
                  />
                </div>
              )}

              <details className="group rounded-xl border border-gray-100 bg-surface-muted px-4 py-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-ink-secondary">
                  Other identifiers (optional)
                  <span className="text-brand-primary transition-transform group-open:rotate-180">▼</span>
                </summary>
                <div className="mt-4 grid gap-3 border-t border-gray-200 pt-4 sm:grid-cols-2">
                  {["username", "email", "ip", "domain"].map((name) => (
                    <input
                      key={name}
                      name={name}
                      value={form[name]}
                      onChange={onChange}
                      placeholder={name}
                      className="input-field"
                    />
                  ))}
                </div>
              </details>
            </motion.div>
          </AnimatePresence>

          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
              {error}
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading ? "Running pipelines…" : "Run investigation"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
