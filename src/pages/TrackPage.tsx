import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  formatDate,
  formatStatus,
  getTrackedRequest,
  type PublicRequest,
  type RequestStatus,
} from "../lib/api";

const statusStyles: Record<RequestStatus, string> = {
  OPEN: "bg-amber-100 text-amber-900",
  IN_PROGRESS: "bg-blue-100 text-blue-900",
  RESOLVED: "bg-emerald-100 text-emerald-900",
  CLOSED: "bg-slate-200 text-slate-800",
};

export function TrackPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get("code") ?? "");
  const [request, setRequest] = useState<PublicRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function lookup(value: string) {
    setLoading(true);
    setError("");
    setRequest(null);
    try {
      const result = await getTrackedRequest(value);
      setRequest(result.request);
      setSearchParams({ code: value.trim().toUpperCase() }, { replace: true });
    } catch (lookupError) {
      setError(
        lookupError instanceof Error ? lookupError.message : "Unable to find that request.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initialCode = searchParams.get("code");
    if (initialCode) void lookup(initialCode);
    // Only run when the page first receives its URL-provided code.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lookup(code);
  }

  return (
    <section className="mx-auto max-w-3xl">
      <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
        Request status
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        Track a request
      </h1>
      <p className="mt-3 text-lg text-slate-600">
        Enter the private tracking code provided after submission.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row"
      >
        <label htmlFor="tracking-code" className="sr-only">
          Tracking code
        </label>
        <input
          id="tracking-code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          required
          pattern="C311-[A-Fa-f0-9]{16}"
          placeholder="C311-0123456789ABCDEF"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 font-mono uppercase focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-blue-800 px-6 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-60"
        >
          {loading ? "Checking…" : "Check status"}
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          {error}
        </p>
      )}

      {request && (
        <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7">
            <div>
              <p className="font-mono text-sm font-semibold text-blue-700">
                {request.trackingCode}
              </p>
              <h2 className="mt-2 text-2xl font-bold">{request.subCategory}</h2>
              <p className="mt-1 text-slate-600">{request.campus}</p>
            </div>
            <span className={`self-start rounded-full px-3 py-1 text-sm font-bold ${statusStyles[request.status]}`}>
              {formatStatus(request.status)}
            </span>
          </div>

          <div className="grid gap-8 p-5 sm:p-7 md:grid-cols-[1fr_280px]">
            <div>
              <h3 className="font-bold">Report details</h3>
              <p className="mt-3 whitespace-pre-wrap text-slate-700">{request.description}</p>
              {request.location && (
                <p className="mt-4 text-sm text-slate-600">
                  <strong>Location:</strong> {request.location}
                </p>
              )}
              <p className="mt-2 text-sm text-slate-500">
                Submitted {formatDate(request.createdAt)}
              </p>
            </div>

            <div>
              <h3 className="font-bold">Progress</h3>
              <ol className="mt-4 space-y-0">
                {request.events.map((event, index) => (
                  <li key={`${event.createdAt}-${index}`} className="relative pb-6 pl-7 last:pb-0">
                    {index < request.events.length - 1 && (
                      <span className="absolute left-[7px] top-4 h-full w-px bg-slate-200" />
                    )}
                    <span className="absolute left-0 top-1 h-4 w-4 rounded-full border-4 border-blue-100 bg-blue-700" />
                    <p className="text-sm font-bold">{formatStatus(event.status)}</p>
                    {event.note && <p className="mt-1 text-sm text-slate-600">{event.note}</p>}
                    <p className="mt-1 text-xs text-slate-500">{formatDate(event.createdAt)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
