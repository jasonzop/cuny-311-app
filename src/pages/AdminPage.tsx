import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  adminLogin,
  adminLogout,
  formatDate,
  formatStatus,
  getAdminRequests,
  getAdminSession,
  updateAdminRequest,
  type AdminRequest,
  type RequestStatus,
} from "../lib/api";

const statuses: RequestStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];

export function AdminPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [filter, setFilter] = useState<RequestStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void getAdminSession()
      .then((result) => setAuthenticated(result.authenticated))
      .catch(() => setAuthenticated(false))
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    setLoading(true);
    setError("");
    void getAdminRequests(filter === "ALL" ? undefined : filter)
      .then((result) => setRequests(result.requests))
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : "Unable to load requests.");
      })
      .finally(() => setLoading(false));
  }, [authenticated, filter]);

  const visibleRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return requests;
    return requests.filter((request) =>
      [
        request.trackingCode,
        request.campus,
        request.subCategory,
        request.description,
        request.reporterEmail ?? "",
      ].some((value) => value.toLowerCase().includes(query)),
    );
  }, [requests, search]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await adminLogin(email, password);
      setPassword("");
      setAuthenticated(true);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await adminLogout().catch(() => undefined);
    setAuthenticated(false);
    setRequests([]);
  }

  async function saveRequest(
    id: string,
    status: RequestStatus,
    adminNote: string,
  ) {
    setError("");
    try {
      const result = await updateAdminRequest(id, status, adminNote);
      setRequests((current) =>
        current.map((request) =>
          request.id === id
            ? {
                ...request,
                status: result.request.status,
                adminNotes: adminNote,
                updatedAt: result.request.updatedAt,
              }
            : request,
        ),
      );
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save changes.");
      throw saveError;
    }
  }

  function exportCsv() {
    const headings = [
      "Tracking code",
      "Campus",
      "Category",
      "Subcategory",
      "Status",
      "Priority",
      "Submitted",
      "Description",
    ];
    const escape = (value: string) => `"${value.replaceAll('"', '""')}"`;
    const rows = visibleRequests.map((request) =>
      [
        request.trackingCode,
        request.campus,
        request.mainCategory,
        request.subCategory,
        request.status,
        request.priority ? "Yes" : "No",
        request.createdAt,
        request.description,
      ]
        .map((value) => escape(value))
        .join(","),
    );
    const blob = new Blob([[headings.map(escape).join(","), ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `campus-requests-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (checkingSession) {
    return <p className="py-20 text-center text-slate-600">Checking staff session…</p>;
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-bold uppercase tracking-widest text-blue-700">Restricted</p>
        <h1 className="mt-2 text-3xl font-bold">Staff sign in</h1>
        <p className="mt-3 text-slate-600">
          Use the administrator credentials configured in Vercel.
        </p>
        <form onSubmit={handleLogin} className="mt-7 space-y-5">
          <label className="block text-sm font-semibold">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="username"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={12}
              autoComplete="current-password"
              className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"
            />
          </label>
          {error && <ErrorMessage message={error} />}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
            Staff workspace
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Request dashboard
          </h1>
          <p className="mt-2 text-slate-600">Review, prioritize, and update campus reports.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            disabled={!visibleRequests.length}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1fr_auto]">
        <label className="sr-only" htmlFor="admin-search">
          Search requests
        </label>
        <input
          id="admin-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search tracking code, campus, email, or description"
          className="w-full rounded-xl border border-slate-300 px-4 py-2.5"
        />
        <div className="flex flex-wrap gap-1" aria-label="Filter by status">
          {(["ALL", ...statuses] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={`rounded-lg px-3 py-2 text-xs font-bold ${
                filter === status
                  ? "bg-blue-800 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {status === "ALL" ? "All" : formatStatus(status)}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorMessage message={error} />}

      <div className="mt-5 space-y-4">
        {loading && <p className="py-12 text-center text-slate-600">Loading requests…</p>}
        {!loading && visibleRequests.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
            No requests match this view.
          </div>
        )}
        {!loading &&
          visibleRequests.map((request) => (
            <RequestCard key={request.id} request={request} onSave={saveRequest} />
          ))}
      </div>
    </section>
  );
}

function RequestCard({
  request,
  onSave,
}: {
  request: AdminRequest;
  onSave: (id: string, status: RequestStatus, note: string) => Promise<void>;
}) {
  const [status, setStatus] = useState(request.status);
  const [note, setNote] = useState(request.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    setSaved(false);
    try {
      await onSave(request.id, status, note);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <code className="text-sm font-bold text-blue-800">{request.trackingCode}</code>
            {request.priority && (
              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                Priority
              </span>
            )}
          </div>
          <h2 className="mt-2 text-xl font-bold">{request.subCategory}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {request.campus} · {formatDate(request.createdAt)}
          </p>
        </div>
        <select
          aria-label={`Status for ${request.trackingCode}`}
          value={status}
          onChange={(event) => setStatus(event.target.value as RequestStatus)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold"
        >
          {statuses.map((option) => (
            <option key={option} value={option}>
              {formatStatus(option)}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-4 whitespace-pre-wrap text-slate-800">{request.description}</p>

      <dl className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="font-semibold text-slate-500">Reporter</dt>
          <dd className="mt-1 text-slate-900">
            {request.anonymous ? "Anonymous" : request.reporterName || "Not provided"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-500">Email</dt>
          <dd className="mt-1 break-all text-slate-900">
            {request.reporterEmail || "Not collected"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-500">Location</dt>
          <dd className="mt-1 text-slate-900">{request.location || "Not provided"}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-500">Category</dt>
          <dd className="mt-1 text-slate-900">{request.mainCategory}</dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-end">
        <label className="flex-1 text-sm font-semibold">
          Public status note
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={1000}
            rows={2}
            placeholder="Optional note shown in the requester’s timeline"
            className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 font-normal"
          />
        </label>
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="rounded-xl bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:opacity-60"
        >
          {saving ? "Saving…" : saved ? "Saved" : "Save update"}
        </button>
      </div>
    </article>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
      {message}
    </p>
  );
}
