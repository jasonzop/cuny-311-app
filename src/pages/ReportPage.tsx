import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  CAMPUSES,
  MAIN_CATEGORIES,
  SUBCATEGORIES,
  type Campus,
  type MainCategoryId,
} from "../../shared/catalog";
import { submitRequest } from "../lib/api";

type Step = "campus" | "category" | "details" | "success";

const steps: Array<{ id: Exclude<Step, "success">; label: string }> = [
  { id: "campus", label: "Campus" },
  { id: "category", label: "Issue type" },
  { id: "details", label: "Details" },
];

export function ReportPage() {
  const [step, setStep] = useState<Step>("campus");
  const [search, setSearch] = useState("");
  const [campus, setCampus] = useState<Campus | null>(null);
  const [mainCategory, setMainCategory] = useState<MainCategoryId | null>(null);
  const [subCategory, setSubCategory] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [reporterName, setReporterName] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(false);
  const [website, setWebsite] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const filteredCampuses = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? CAMPUSES.filter((item) => item.toLowerCase().includes(query))
      : CAMPUSES;
  }, [search]);

  function chooseCampus(value: Campus) {
    setCampus(value);
    setStep("category");
    setError("");
  }

  function chooseCategory(value: MainCategoryId) {
    setMainCategory(value);
    setSubCategory("");
  }

  function continueToDetails() {
    if (!mainCategory || !subCategory) {
      setError("Choose a category and subcategory to continue.");
      return;
    }
    setError("");
    setStep("details");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!campus || !mainCategory || !subCategory) return;

    setSubmitting(true);
    setError("");
    try {
      const result = await submitRequest({
        campus,
        mainCategory,
        subCategory,
        anonymous,
        reporterName,
        reporterEmail,
        location,
        description,
        priority,
        website,
      });
      setTrackingCode(result.request.trackingCode);
      setStep("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to submit the request.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setStep("campus");
    setSearch("");
    setCampus(null);
    setMainCategory(null);
    setSubCategory("");
    setAnonymous(false);
    setReporterName("");
    setReporterEmail("");
    setLocation("");
    setDescription("");
    setPriority(false);
    setTrackingCode("");
    setError("");
  }

  if (step === "success") {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
          ✓
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
          Request received
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Save your tracking code
        </h1>
        <p className="mt-3 text-slate-600">
          You will need this private code to check the request’s progress. It cannot be
          recovered if it is lost.
        </p>
        <div className="mt-6 rounded-xl border border-dashed border-blue-300 bg-blue-50 p-5 text-center">
          <code className="break-all text-xl font-bold tracking-wide text-blue-950 sm:text-2xl">
            {trackingCode}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(trackingCode)}
            className="mt-4 block w-full text-sm font-semibold text-blue-800 hover:text-blue-950"
          >
            Copy tracking code
          </button>
        </div>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            to={`/track?code=${encodeURIComponent(trackingCode)}`}
            className="rounded-xl bg-blue-800 px-5 py-3 text-center font-semibold text-white hover:bg-blue-900"
          >
            Track this request
          </Link>
          <button
            type="button"
            onClick={reset}
            className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            Submit another
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section>
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-700">
            Campus support
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Report a campus issue
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-slate-600">
            Send facilities, technology, safety, or student-service concerns to a
            trackable workflow.
          </p>
        </div>

        <ol aria-label="Report progress" className="mb-8 grid grid-cols-3 gap-2">
          {steps.map((item, index) => {
            const activeIndex = steps.findIndex((candidate) => candidate.id === step);
            const complete = index < activeIndex;
            const active = item.id === step;
            return (
              <li key={item.id} className="min-w-0">
                <div
                  className={`h-1.5 rounded-full ${active || complete ? "bg-blue-700" : "bg-slate-200"}`}
                />
                <p
                  className={`mt-2 truncate text-xs font-semibold sm:text-sm ${active ? "text-blue-800" : "text-slate-500"}`}
                >
                  {index + 1}. {item.label}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {step === "campus" && (
            <div>
              <h2 className="text-2xl font-bold">Where did it happen?</h2>
              <label htmlFor="campus-search" className="mt-5 block text-sm font-semibold">
                Find your campus
              </label>
              <input
                id="campus-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by campus name"
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              <div className="mt-4 grid max-h-[430px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredCampuses.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => chooseCampus(item)}
                    className="rounded-xl border border-slate-200 p-4 text-left text-sm font-semibold text-slate-800 transition hover:border-blue-500 hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "category" && campus && (
            <div>
              <button
                type="button"
                onClick={() => setStep("campus")}
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                ← Change campus
              </button>
              <p className="mt-4 text-sm text-slate-500">{campus}</p>
              <h2 className="mt-1 text-2xl font-bold">What kind of issue is this?</h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {MAIN_CATEGORIES.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => chooseCategory(category.id)}
                    aria-pressed={mainCategory === category.id}
                    className={`rounded-xl border p-4 text-left transition focus:outline-none focus:ring-4 focus:ring-blue-100 ${
                      mainCategory === category.id
                        ? "border-blue-700 bg-blue-50 ring-1 ring-blue-700"
                        : "border-slate-200 hover:border-blue-400"
                    }`}
                  >
                    <span className="block font-bold text-slate-950">{category.title}</span>
                    <span className="mt-1 block text-sm text-slate-600">
                      {category.description}
                    </span>
                  </button>
                ))}
              </div>

              {mainCategory && (
                <div className="mt-6">
                  <label htmlFor="subcategory" className="block text-sm font-semibold">
                    Subcategory
                  </label>
                  <select
                    id="subcategory"
                    value={subCategory}
                    onChange={(event) => setSubCategory(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100"
                  >
                    <option value="">Select the closest match</option>
                    {SUBCATEGORIES[mainCategory].map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {error && <ErrorMessage message={error} />}
              <button
                type="button"
                onClick={continueToDetails}
                className="mt-6 w-full rounded-xl bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900"
              >
                Continue to details
              </button>
            </div>
          )}

          {step === "details" && campus && mainCategory && (
            <form onSubmit={handleSubmit}>
              <button
                type="button"
                onClick={() => setStep("category")}
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                ← Change issue type
              </button>
              <h2 className="mt-4 text-2xl font-bold">Tell us what happened</h2>
              <p className="mt-1 text-sm text-slate-600">
                {campus} · {subCategory}
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Your name <span className="font-normal text-slate-500">(optional)</span>
                  <input
                    type="text"
                    value={reporterName}
                    onChange={(event) => setReporterName(event.target.value)}
                    disabled={anonymous}
                    maxLength={100}
                    autoComplete="name"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal disabled:bg-slate-100"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Email {anonymous ? "(not collected)" : "*"}
                  <input
                    type="email"
                    value={reporterEmail}
                    onChange={(event) => setReporterEmail(event.target.value)}
                    disabled={anonymous}
                    required={!anonymous}
                    maxLength={254}
                    autoComplete="email"
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal disabled:bg-slate-100"
                  />
                </label>
              </div>

              <label className="mt-4 flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(event) => setAnonymous(event.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span>
                  <strong className="block text-slate-900">Submit anonymously</strong>
                  <span className="text-slate-600">
                    Name and email will not be stored. Staff will not be able to contact you.
                  </span>
                </span>
              </label>

              <label className="mt-5 block text-sm font-semibold">
                Location <span className="font-normal text-slate-500">(optional)</span>
                <input
                  type="text"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  maxLength={160}
                  placeholder="Building, floor, room, or nearby landmark"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"
                />
              </label>

              <label className="mt-5 block text-sm font-semibold">
                Description *
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  minLength={20}
                  maxLength={4000}
                  required
                  rows={6}
                  placeholder="Explain what happened, when you noticed it, and any details that could help staff respond."
                  className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 font-normal"
                />
                <span className="mt-1 block text-right font-normal text-slate-500">
                  {description.length}/4000
                </span>
              </label>

              <label className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm">
                <input
                  type="checkbox"
                  checked={priority}
                  onChange={(event) => setPriority(event.target.checked)}
                  className="mt-0.5 h-4 w-4"
                />
                <span>
                  <strong className="block text-rose-900">Needs prompt attention</strong>
                  <span className="text-rose-800">
                    This does not contact emergency services. Call 911 for immediate danger.
                  </span>
                </span>
              </label>

              <label className="absolute -left-[10000px]" aria-hidden="true">
                Website
                <input
                  type="text"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>

              {error && <ErrorMessage message={error} />}
              <button
                type="submit"
                disabled={submitting}
                className="mt-6 w-full rounded-xl bg-blue-800 px-5 py-3 font-semibold text-white hover:bg-blue-900 disabled:cursor-wait disabled:opacity-60"
              >
                {submitting ? "Submitting…" : "Submit request"}
              </button>
            </form>
          )}
        </div>
      </section>

      <aside className="space-y-4 lg:pt-24">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold">Already submitted?</h2>
          <p className="mt-2 text-sm text-slate-600">
            Use the private code you received to see status updates.
          </p>
          <Link
            to="/track"
            className="mt-4 inline-flex font-semibold text-blue-700 hover:text-blue-900"
          >
            Track a request →
          </Link>
        </div>
        <div className="rounded-2xl bg-blue-950 p-5 text-blue-50">
          <h2 className="font-bold text-white">Before you submit</h2>
          <ul className="mt-3 space-y-2 text-sm text-blue-100">
            <li>• Include a precise campus location.</li>
            <li>• Describe one issue per request.</li>
            <li>• Avoid sensitive personal information.</li>
            <li>• Save the tracking code shown afterward.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
      {message}
    </p>
  );
}
