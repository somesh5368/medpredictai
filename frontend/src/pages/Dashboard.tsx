import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import Loader from "../components/Loader";
import { getHistory } from "../services/api";

type Row = {
  _id?: string;
  date?: string;
  probability?: number;
  result?: string;
  modelType?: string;
};

function formatShortDate(iso: string | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function Dashboard() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getHistory();
        if (!mounted) return;
        setRows(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        const ax = err as { response?: { data?: { error?: string } }; message?: string };
        const msg =
          ax?.response?.data?.error || ax?.message || "Failed to load analytics.";
        if (mounted) setError(String(msg));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const { lineData, riskBars, modelBars, stats } = useMemo(() => {
    const sorted = [...rows].sort((a, b) => {
      const ta = a.date ? new Date(a.date).getTime() : 0;
      const tb = b.date ? new Date(b.date).getTime() : 0;
      return ta - tb;
    });

    const lineData = sorted.map((r, i) => ({
      index: i + 1,
      label: formatShortDate(r.date),
      probability: typeof r.probability === "number" ? Math.round(r.probability * 1000) / 10 : 0,
      result: r.result ?? "",
      modelType: r.modelType ?? ""
    }));

    let high = 0;
    let low = 0;
    for (const r of rows) {
      if (r.result === "HIGH") high += 1;
      else if (r.result === "LOW") low += 1;
    }
    const riskBars = [
      { name: "HIGH", count: high },
      { name: "LOW", count: low }
    ];

    let heart = 0;
    let diabetes = 0;
    for (const r of rows) {
      if (r.modelType === "heart") heart += 1;
      else if (r.modelType === "diabetes") diabetes += 1;
    }
    const modelBars = [
      { name: "Heart", count: heart },
      { name: "Diabetes", count: diabetes }
    ];

    const last = sorted.length ? sorted[sorted.length - 1] : null;
    const lastProb =
      last && typeof last.probability === "number"
        ? Math.round(last.probability * 1000) / 10
        : null;

    const stats = {
      total: rows.length,
      lastResult: last?.result ?? "—",
      lastProbability: lastProb,
      lastDate: last?.date ? formatShortDate(last.date) : "—"
    };

    return { lineData, riskBars, modelBars, stats };
  }, [rows]);

  if (loading) {
    return (
      <div className="glass p-6">
        <Loader label="Loading analytics…" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className="glass p-8 text-center">
        <h1 className="text-xl font-semibold text-slate-900">Your dashboard</h1>
        <p className="mt-2 text-sm text-slate-600">
          Run a prediction to see charts and trends for your account.
        </p>
        <Link
          to="/predict"
          className="btn btn-primary mt-6 inline-flex"
        >
          Start prediction
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Visual summary of your saved predictions (account-scoped).
          </p>
        </div>
        <Link to="/history" className="btn btn-secondary self-start sm:self-auto">
          View full history
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass p-5">
          <p className="text-xs font-medium text-slate-500">Total runs</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.total}</p>
        </div>
        <div className="glass p-5">
          <p className="text-xs font-medium text-slate-500">Latest risk band</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{stats.lastResult}</p>
        </div>
        <div className="glass p-5">
          <p className="text-xs font-medium text-slate-500">Latest model probability</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {stats.lastProbability != null ? `${stats.lastProbability}%` : "—"}
          </p>
          <p className="mt-1 text-xs text-slate-500">Last run: {stats.lastDate}</p>
        </div>
      </div>

      <div className="glass p-6">
        <h2 className="text-lg font-semibold text-slate-900">Probability over time</h2>
        <p className="mt-1 text-sm text-slate-600">
          Chronological model confidence for each saved prediction (order 1…n).
        </p>
        <div className="mt-4 h-[320px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis
                tick={{ fontSize: 12 }}
                domain={[0, "auto"]}
                label={{ value: "%", angle: -90, position: "insideLeft" }}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, "Probability"]}
                labelFormatter={(_, payload) => {
                  const p = payload?.[0]?.payload as { modelType?: string; result?: string } | undefined;
                  const bits = [p?.modelType, p?.result].filter(Boolean);
                  return bits.length ? bits.join(" · ") : "Run";
                }}
              />
              <Line
                type="monotone"
                dataKey="probability"
                stroke="#0d6efd"
                strokeWidth={2}
                dot={{ r: 4, fill: "#0d6efd" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass p-6">
          <h2 className="text-lg font-semibold text-slate-900">Outcomes</h2>
          <p className="mt-1 text-sm text-slate-600">Count of HIGH vs LOW classifications.</p>
          <div className="mt-4 h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskBars} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d6efd" radius={[8, 8, 0, 0]} name="Predictions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass p-6">
          <h2 className="text-lg font-semibold text-slate-900">Models used</h2>
          <p className="mt-1 text-sm text-slate-600">Runs by disease model type.</p>
          <div className="mt-4 h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelBars} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} name="Runs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
