export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 bg-white/50">
      <div className="mx-auto w-full max-w-6xl px-4 py-6">
        <div className="flex flex-col items-center justify-between gap-2 text-sm text-slate-600 sm:flex-row">
          <div>© 2026 AI Health Predictor</div>
          <div className="text-xs text-slate-500">
            Built for demo & learning. Not medical advice.
          </div>
        </div>
      </div>
    </footer>
  );
}

