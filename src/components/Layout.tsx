import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

function navigationClass({ isActive }: { isActive: boolean }) {
  return [
    "rounded-lg px-3 py-2 text-sm font-semibold transition",
    isActive
      ? "bg-white text-blue-900 shadow-sm"
      : "text-blue-100 hover:bg-white/10 hover:text-white",
  ].join(" ");
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <a
        href="#main-content"
        className="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="border-b border-blue-950/20 bg-blue-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <NavLink to="/" className="flex min-w-0 items-center gap-3">
            <img
              src="/University_Name_Correct_Logo_Usage3.png"
              alt=""
              className="h-11 w-auto rounded bg-white object-contain p-1"
            />
            <div className="min-w-0">
              <p className="truncate text-lg font-bold tracking-tight sm:text-xl">
                Campus Service Requests
              </p>
              <p className="text-xs text-blue-200">Student-built CUNY support prototype</p>
            </div>
          </NavLink>

          <nav aria-label="Primary navigation" className="flex gap-1 overflow-x-auto">
            <NavLink to="/" end className={navigationClass}>
              Report an issue
            </NavLink>
            <NavLink to="/track" className={navigationClass}>
              Track request
            </NavLink>
            <NavLink to="/admin" className={navigationClass}>
              Staff portal
            </NavLink>
          </nav>
        </div>
      </header>

      <div className="border-b border-amber-200 bg-amber-50">
        <p className="mx-auto max-w-7xl px-4 py-2 text-sm text-amber-950 sm:px-6">
          <strong>Not an emergency service.</strong> This student project is not affiliated
          with CUNY or NYC 311. For immediate danger, call 911 or campus Public Safety.
        </p>
      </div>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>Built as an educational portfolio project.</p>
          <p>Do not include passwords, financial information, or medical records.</p>
        </div>
      </footer>
    </div>
  );
}
