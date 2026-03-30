import { type FormEvent, useMemo, useState } from "react";
import Loader from "./Loader";

type ModelType = "heart" | "diabetes";

type Props = {
  onSubmit: (payload: any) => Promise<void>;
  loading?: boolean;
  error?: string | null;
};

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (name: string, value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-semibold text-slate-700">{label}</div>
      <input
        className="input"
        inputMode="decimal"
        name={name}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

function parseFiniteNumber(v: string) {
  if (typeof v !== "string") return undefined;
  const trimmed = v.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

export default function InputForm({ onSubmit, loading = false, error }: Props) {
  const [modelType, setModelType] = useState<ModelType>("heart");
  const [values, setValues] = useState<Record<string, string>>({});
  const [localError, setLocalError] = useState<string | null>(null);

  const fields = useMemo(() => {
    if (modelType === "heart") {
      return [
        { key: "age", label: "Age", placeholder: "e.g. 63" },
        { key: "sex", label: "Sex (0=female, 1=male)", placeholder: "0 or 1" },
        { key: "cp", label: "Chest pain type (cp)", placeholder: "0-3" },
        { key: "trestbps", label: "Resting blood pressure", placeholder: "e.g. 145" },
        { key: "chol", label: "Cholesterol", placeholder: "e.g. 233" },
        { key: "thalach", label: "Max heart rate (thalach)", placeholder: "e.g. 150" },
      ];
    }

    return [
      { key: "pregnancies", label: "Pregnancies", placeholder: "e.g. 6" },
      { key: "glucose", label: "Glucose", placeholder: "e.g. 148" },
      { key: "bloodPressure", label: "Blood Pressure", placeholder: "e.g. 72" },
      { key: "skinThickness", label: "Skin Thickness", placeholder: "e.g. 35" },
      { key: "insulin", label: "Insulin", placeholder: "e.g. 0" },
      { key: "bmi", label: "BMI", placeholder: "e.g. 33.6" },
      {
        key: "diabetesPedigreeFunction",
        label: "Diabetes Pedigree Function",
        placeholder: "e.g. 0.627",
      },
      { key: "age", label: "Age", placeholder: "e.g. 50" },
    ];
  }, [modelType]);

  function setField(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);

    // Validate required fields for selected model type
    const payload: any = { modelType };

    for (const f of fields) {
      const n = parseFiniteNumber(values[f.key] ?? "");
      if (n === undefined) {
        setLocalError(`Please enter a valid number for "${f.label}".`);
        return;
      }
      payload[f.key] = n;
    }

    // Optional common field
    const sex = parseFiniteNumber(values.sex ?? "");
    if (sex !== undefined) payload.sex = sex;

    await onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="glass p-6 sm:p-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Make a Prediction
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Choose a model and enter patient values to estimate risk.
            </p>
          </div>

          <label className="block">
            <div className="mb-1 text-xs font-semibold text-slate-700">Model</div>
            <select
              className="input"
              value={modelType}
              onChange={(e) => {
                const next = e.target.value as ModelType;
                setModelType(next);
              }}
            >
              <option value="heart">Heart Disease</option>
              <option value="diabetes">Diabetes</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((f) => (
            <Field
              key={f.key}
              label={f.label}
              name={f.key}
              value={values[f.key] ?? ""}
              onChange={setField}
              placeholder={f.placeholder}
            />
          ))}
        </div>

        {localError || error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {localError || error}
          </div>
        ) : null}

        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            className="btn-primary w-full sm:w-auto"
            disabled={loading}
          >
            {loading ? "Predicting..." : "Submit Prediction"}
          </button>

          {loading ? <Loader label="Calling the AI model…" /> : null}
        </div>
      </div>
    </form>
  );
}

