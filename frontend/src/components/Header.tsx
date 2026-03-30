import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function linkClass({ isActive }: { isActive: boolean }) {
  const base =
    "rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-white/70";
  return isActive
    ? `${base} bg-white/80 text-slate-900 shadow-sm`
    : `${base} text-slate-700`;
}

export default function Header() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const { user, logout, loading } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/60 backdrop-blur-lg">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <NavLink to="/" className="group inline-flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-brand text-white shadow-sm transition group-hover:shadow-md">
            M
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-slate-900">MedPredict AI</div>
            <div className="text-xs text-slate-500">Disease Prediction System</div>
          </div>
        </NavLink>

        <nav className="flex flex-wrap items-center gap-1 rounded-2xl bg-white/50 p-1 ring-1 ring-slate-200/70">
          <NavLink to="/" className={linkClass} aria-current={isHome ? "page" : undefined}>
            Home
          </NavLink>
          {user ? (
            <>
              <NavLink to="/predict" className={linkClass}>
                Predict
              </NavLink>
              <NavLink to="/history" className={linkClass}>
                History
              </NavLink>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
              </NavLink>
            </>
          ) : null}
          {!loading && !user ? (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink to="/signup" className={linkClass}>
                Sign up
              </NavLink>
            </>
          ) : null}
        </nav>

        {user ? (
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="hidden max-w-[200px] truncate sm:inline" title={user.email}>
              {user.name ? user.name : user.email}
            </span>
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white"
              onClick={logout}
            >
              Log out
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}
