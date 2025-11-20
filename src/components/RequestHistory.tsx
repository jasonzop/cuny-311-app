// src/components/RequestHistory.tsx

import type { Request } from "../types";
import { MAIN_CATEGORIES } from "../data";

export type RequestHistoryProps = {
  requests: Request[];
  onCancel: (id: number) => void;
};

export function RequestHistory({ requests, onCancel }: RequestHistoryProps) {
  if (requests.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No requests have been submitted yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map((r) => {
        const main = MAIN_CATEGORIES.find((m) => m.id === r.mainCategory);

        return (
          <div
            key={r.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 px-5 py-4 shadow-lg transition hover:shadow-xl"
          >
            {/* Left side: info */}
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-indigo-700">
                {main?.title} · {r.subCategory}
              </div>

              <div className="mt-1 truncate text-sm text-slate-700">
                {r.description}
              </div>

              <div className="mt-1 text-[11px] text-slate-500">
                {r.campus} · {r.submittedAt} ·{" "}
                {r.isAnonymous ? "Anonymous" : r.name}
                {r.location && ` · Location: ${r.location}`}
              </div>
            </div>

            {/* Right side: status + cancel */}
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                {r.isPriority && (
                  <span className="rounded-full bg-rose-100 px-3 py-0.5 text-[10px] font-semibold text-rose-700">
                    URGENT
                  </span>
                )}

                <span
                  className={
                    "rounded-full border px-3 py-0.5 text-[10px] font-semibold " +
                    (r.status === "Open"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-500 border-slate-200")
                  }
                >
                  {r.status}
                </span>
              </div>

              {r.status === "Open" && (
                <button
                  onClick={() => onCancel(r.id)}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-rose-300 text-[14px] leading-none text-rose-600 transition hover:bg-rose-50"
                  title="Cancel this request"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
