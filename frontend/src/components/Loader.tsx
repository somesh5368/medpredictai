export default function Loader({ label = "Predicting..." }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-slate-700">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

