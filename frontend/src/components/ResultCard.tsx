type Props = {
  result: "HIGH" | "LOW";
  probability: number;
};

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export default function ResultCard({ result, probability }: Props) {
  const p = clamp01(probability);
  const pct = Math.round(p * 1000) / 10; // 1 decimal
  const isHigh = result === "HIGH";

  return (
    <div className="glass p-6 sm:p-8">
      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Prediction Result
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Based on the provided inputs and model estimation.
            </p>
          </div>
          <div
            className={[
              "inline-flex items-center rounded-2xl px-3 py-1.5 text-sm font-semibold ring-1",
              isHigh
                ? "bg-red-50 text-red-700 ring-red-200"
                : "bg-emerald-50 text-emerald-700 ring-emerald-200",
            ].join(" ")}
          >
            {result}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between">
            <div className="text-sm font-medium text-slate-700">Probability</div>
            <div className="text-2xl font-semibold text-slate-900">{pct}%</div>
          </div>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              className={[
                "h-full rounded-full transition-all duration-700",
                isHigh ? "bg-red-500" : "bg-emerald-500",
              ].join(" ")}
              style={{ width: `${Math.round(p * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Higher percentage indicates stronger model confidence.
          </p>
        </div>
      </div>
    </div>
  );
}

