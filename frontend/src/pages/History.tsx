import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import HistoryTable from "../components/HistoryTable";
import Loader from "../components/Loader";
import { getHistory } from "../services/api";

export default function History() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getHistory();
        if (!mounted) return;
        setRows(Array.isArray(data) ? data : []);
      } catch (err: any) {
        const msg =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load history.";
        if (!mounted) return;
        setError(String(msg));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <Link to="/dashboard" className="btn btn-secondary text-sm">
          View analytics charts
        </Link>
      </div>
      {loading ? (
        <div className="glass p-6">
          <Loader label="Loading history…" />
        </div>
      ) : error ? (
        <div className="glass p-6">
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        </div>
      ) : (
        <HistoryTable rows={rows} />
      )}
    </div>
  );
}

