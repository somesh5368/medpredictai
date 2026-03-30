import { useState } from "react";
import { useNavigate } from "react-router-dom";
import InputForm from "../components/InputForm";
import { postPredict } from "../services/api";

export default function Predict() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(payload: any) {
    setError(null);
    setLoading(true);
    try {
      const data = await postPredict(payload);
      sessionStorage.setItem("lastResult", JSON.stringify(data));
      navigate("/result", { state: data });
    } catch (err: any) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Prediction failed.";
      setError(String(msg));
    } finally {
      setLoading(false);
    }
  }

  return <InputForm onSubmit={handleSubmit} loading={loading} error={error} />;
}

