import { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ResultCard from "../components/ResultCard";

type ResultState = { result: "HIGH" | "LOW"; probability: number };

export default function Result() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = useMemo(() => {
    const direct = location.state as ResultState | null;
    if (direct?.result && typeof direct.probability === "number") return direct;
    try {
      const cached = sessionStorage.getItem("lastResult");
      if (!cached) return null;
      const parsed = JSON.parse(cached);
      if (parsed?.result && typeof parsed.probability === "number") return parsed as ResultState;
    } catch {
      // ignore
    }
    return null;
  }, [location.state]);

  useEffect(() => {
    if (!state) navigate("/predict", { replace: true });
  }, [navigate, state]);

  if (!state) return null;

  return (
    <div className="flex flex-col gap-6">
      <ResultCard result={state.result} probability={state.probability} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={() => navigate("/predict")}>
          Try Again
        </button>
        <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={() => navigate("/history")}>
          View History
        </button>
      </div>
    </div>
  );
}

