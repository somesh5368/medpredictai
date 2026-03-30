import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  function goPredict() {
    if (user) navigate("/predict");
    else navigate("/login", { state: { from: { pathname: "/predict" } } });
  }

  function goHistory() {
    if (user) navigate("/history");
    else navigate("/login", { state: { from: { pathname: "/history" } } });
  }

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]")
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -60px 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-8 sm:space-y-12">
      <section className="home-grid gap-6">
        <div className="glass relative overflow-hidden p-8 sm:p-10 reveal-up" data-reveal>
          <div className="hero-orb hero-orb-one" />
          <div className="hero-orb hero-orb-two" />
          <div className="relative z-10">
            <div className="inline-flex items-center rounded-2xl bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">
              AI-Powered Preventive Screening
            </div>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Detect Health Risk Earlier With Smarter Predictions
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              MedPredictAI analyzes patient inputs and estimates risk for heart disease and diabetes
              using trained machine learning models. Review outcomes in seconds and keep a clear
              history for follow-up.
            </p>

            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
              <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={goPredict}>
                Start Prediction
              </button>
              <button type="button" className="btn btn-secondary w-full sm:w-auto" onClick={goHistory}>
                View Prediction History
              </button>
            </div>

            <p className="mt-5 text-xs text-slate-500">
              For educational use only. This tool supports screening decisions and does not replace
              professional diagnosis.
            </p>
          </div>
        </div>

        <aside className="glass p-6 sm:p-7 reveal-up reveal-delay-1" data-reveal>
          <h2 className="text-lg font-semibold text-slate-900">Live Risk Visualization</h2>
          <p className="mt-2 text-sm text-slate-600">
            Animated pulse indicators represent how the model assesses probability and confidence.
          </p>
          <div className="mt-6 flex items-center justify-center">
            <div className="pulse-wrap">
              <div className="pulse-ring pulse-ring-1" />
              <div className="pulse-ring pulse-ring-2" />
              <div className="pulse-core">
                <span className="text-xs font-semibold text-blue-700">AI</span>
              </div>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Heart</p>
              <p className="text-base font-semibold text-slate-900">Model</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Diabetes</p>
              <p className="text-base font-semibold text-slate-900">Model</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Output</p>
              <p className="text-base font-semibold text-slate-900">Risk %</p>
            </div>
          </div>
        </aside>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          {
            title: "Fast Assessment",
            desc: "Get model output in real-time for quicker triage and preventive action."
          },
          {
            title: "Clean Workflow",
            desc: "Simple forms with structured fields reduce errors and improve usability."
          },
          {
            title: "History Tracking",
            desc: "Store and review previous predictions to monitor trend progression."
          }
        ].map((item) => (
          <article
            key={item.title}
            className="glass feature-card p-5 sm:p-6 reveal-up"
            data-reveal
          >
            <div className="feature-dot" />
            <h3 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
          </article>
        ))}
      </section>

      <section className="glass p-6 sm:p-8 reveal-up" data-reveal>
        <h2 className="text-2xl font-semibold text-slate-900">How It Works</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { step: "01", title: "Enter Patient Metrics", text: "Provide clinical values in the prediction form." },
            { step: "02", title: "Model Inference", text: "Backend sends inputs to ML service and calculates risk." },
            { step: "03", title: "Review & Track", text: "Inspect outcome and save entries in history for later review." }
          ].map((item) => (
            <div
              key={item.step}
              className="workflow-card rounded-2xl border border-slate-200 bg-white/80 p-5 reveal-up"
              data-reveal
            >
              <span className="text-sm font-bold tracking-wide text-blue-600">{item.step}</span>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="glass cta-strip p-6 sm:p-8 reveal-up" data-reveal>
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Ready to run a new prediction?</h2>
            <p className="mt-1 text-sm text-slate-600">
              Open the predictor and generate a confidence-backed risk result instantly.
            </p>
          </div>
          <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={goPredict}>
            Go to Predictor
          </button>
        </div>
      </section>
    </div>
  );
}

