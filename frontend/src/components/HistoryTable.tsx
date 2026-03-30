type Row = {
  _id?: string;
  date?: string;
  modelType?: string;
  result?: string;
  probability?: number;
};

function formatDate(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString();
}

function formatPct(prob?: number) {
  if (typeof prob !== "number" || !Number.isFinite(prob)) return "-";
  return `${Math.round(prob * 1000) / 10}%`;
}

export default function HistoryTable({ rows }: { rows: Row[] }) {
  return (
    <div className="glass overflow-hidden">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200/70 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Prediction History</h2>
          <p className="text-sm text-slate-600">Latest first</p>
        </div>
      </div>

      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-white/70 backdrop-blur">
            <tr className="border-b border-slate-200/70 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <th className="px-6 py-3">Date</th>
              <th className="px-6 py-3">Model</th>
              <th className="px-6 py-3">Result</th>
              <th className="px-6 py-3">Probability</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60">
            {rows.map((r, idx) => {
              const isHigh = (r.result || "").toUpperCase() === "HIGH";
              return (
                <tr key={r._id || `${idx}`} className="hover:bg-white/60 transition">
                  <td className="px-6 py-4 text-slate-700">{formatDate(r.date)}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {(r.modelType || "-").toString().toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={[
                        "inline-flex rounded-xl px-2.5 py-1 text-xs font-semibold ring-1",
                        isHigh
                          ? "bg-red-50 text-red-700 ring-red-200"
                          : "bg-emerald-50 text-emerald-700 ring-emerald-200",
                      ].join(" ")}
                    >
                      {(r.result || "-").toString().toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-700">{formatPct(r.probability)}</td>
                </tr>
              );
            })}

            {rows.length === 0 ? (
              <tr>
                <td className="px-6 py-8 text-slate-600" colSpan={4}>
                  No predictions yet. Run a prediction to see history here.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

