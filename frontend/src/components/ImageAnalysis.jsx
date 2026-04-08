import { motion } from "framer-motion";
import { Camera, ScanFace, ImageIcon, Sparkles } from "lucide-react";
import { Card } from "./ui/Card";

function Chip({ children }) {
  return (
    <span className="inline-flex rounded-lg border border-gray-200 bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink">
      {children}
    </span>
  );
}

export default function ImageAnalysis({ items, input }) {
  const exif = items?.find((i) => i.source === "exif");
  const faces = items?.find((i) => i.source === "face_detection");
  const reverse = items?.find((i) => i.source === "reverse_image_search");
  const fields = exif?.fields || {};
  const regions = faces?.regions || [];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <Card>
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <ImageIcon className="h-4 w-4 text-brand-primary" strokeWidth={1.75} />
              Preview
            </div>
            <div className="flex aspect-video flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-surface-muted text-sm text-ink-secondary">
              <Camera className="mb-2 h-10 w-10 text-brand-primary/70" strokeWidth={1.25} />
              {input?.image_path ? (
                <span className="break-all px-3 text-center font-mono text-xs opacity-90">Stored on server</span>
              ) : (
                <span>No image in this case</span>
              )}
            </div>
            {regions.length > 0 && (
              <p className="mt-3 flex items-center gap-1 text-[11px] text-ink-secondary">
                <ScanFace className="h-3.5 w-3.5 text-brand-secondary" />
                {regions.length} face region{regions.length !== 1 ? "s" : ""} (outline simulated in UI)
              </p>
            )}
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card>
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
              <Sparkles className="h-4 w-4 text-brand-secondary" strokeWidth={1.75} />
              Face detection
            </div>
            <div className="relative min-h-[160px] rounded-xl border border-gray-100 bg-surface-muted p-4">
              <div className="pointer-events-none absolute inset-4 rounded-lg border-2 border-dashed border-brand-secondary/30" />
              <p className="relative z-10 text-sm font-medium text-ink">
                {faces?.face_count != null ? `${faces.face_count} face(s) detected` : "No face data"}
              </p>
              <ul className="relative z-10 mt-3 space-y-1 font-mono text-xs text-ink-secondary">
                {regions.slice(0, 6).map((r, i) => (
                  <li key={i}>
                    Region {i + 1}: {r.w}×{r.h} @ ({r.x}, {r.y})
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <Card>
          <h3 className="mb-4 font-display text-base font-semibold text-ink">Metadata</h3>
          {Object.keys(fields).length === 0 ? (
            <p className="text-sm text-ink-secondary">No EXIF fields extracted.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {Object.entries(fields)
                .slice(0, 36)
                .map(([k, v]) => (
                  <Chip key={k}>
                    {k}: {String(v).slice(0, 48)}
                  </Chip>
                ))}
            </div>
          )}
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}>
        <Card>
          <h3 className="mb-2 font-display text-base font-semibold text-ink">Matches (mock)</h3>
          <p className="mb-4 text-xs text-ink-secondary">{reverse?.disclaimer || "Reverse search placeholder."}</p>
          <div className="flex flex-wrap gap-2">
            {(reverse?.mock_possible_matches || [{ title: "No automated matches" }]).map((m, i) => (
              <Chip key={i}>{m.title}</Chip>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
