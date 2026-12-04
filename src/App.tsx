// src/App.tsx

import { useState } from "react";
import type { FormEvent } from "react";
import { Header } from "./components/Header";
import type { Request, Step, Campus, MainCategoryId } from "./types";
import { CAMPUSES, MAIN_CATEGORIES, SUBCATEGORIES } from "./data";
import { RequestHistory } from "./components/RequestHistory";

/* ================================
   Main App
================================ */

function App() {
  const [step, setStep] = useState<Step>("selectCampus");
  const [selectedCampus, setSelectedCampus] = useState<Campus | null>(null);
  const [selectedMain, setSelectedMain] = useState<MainCategoryId | null>(null);
  const [selectedSub, setSelectedSub] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [requests, setRequests] = useState<Request[]>([]);

  /* ================================
     Navigation helpers
  ================================= */

  const goHome = () => {
    setStep("selectCampus");
    setSelectedCampus(null);
    setSelectedMain(null);
    setSelectedSub(null);
    setMessage(null);
  };

  const openHistory = () => {
    setStep("history");
    setMessage(null);
  };

  const handleCampusSelect = (campus: Campus) => {
    setSelectedCampus(campus);
    setSelectedMain(null);
    setSelectedSub(null);
    setMessage(null);
    setStep("selectMain");
  };

  const handleSelectMain = (id: MainCategoryId) => {
    setSelectedMain(id);
    setSelectedSub(null);
    setMessage(null);
    setStep("selectSub");
  };

  const handleSelectSub = (sub: string) => {
    setSelectedSub(sub);
    setMessage(null);
    setName("");
    setAnonymous(false);
    setLocation("");
    setDescription("");
    setPriority(false);
    setStep("fillForm");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCampus || !selectedMain || !selectedSub) return;

    if (!description.trim()) {
      setMessage("Please provide a description.");
      return;
    }

    const newRequest: Request = {
      id: Date.now(),
      campus: selectedCampus,
      mainCategory: selectedMain,
      subCategory: selectedSub,
      name: anonymous ? "Anonymous" : name.trim() || "Anonymous",
      isAnonymous: anonymous || !name.trim(),
      location: location.trim() || undefined,
      description: description.trim(),
      isPriority: priority,
      submittedAt: "Just now",
      status: "Open",
    };

    setRequests((prev) => [newRequest, ...prev]);
    setMessage("Your request has been submitted and added to history.");
    setStep("selectMain");
    setSelectedMain(null);
    setSelectedSub(null);
  };

  const handleCancel = (id: number) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === id && r.status === "Open"
          ? { ...r, status: "Cancelled" }
          : r
      )
    );
  };

  /* ================================
     Step Views
  ================================= */

  switch (step) {
    // STEP: Home — campus grid
    case "selectCampus":
      return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900">
          <Header onOpenHistory={openHistory} />
          <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
            <section>
              <h2 className="mb-2 text-3xl font-semibold">
                Start by selecting your campus
              </h2>
              <p className="mb-6 text-base text-slate-600">
                Choose where this issue, concern, or suggestion applies.
              </p>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {CAMPUSES.map((campus) => (
                  <button
                    key={campus}
                    onClick={() => handleCampusSelect(campus)}
                    className="rounded-xl border border-slate-200 bg-white/95 px-4 py-3 text-left text-sm font-medium text-slate-800 shadow-sm transition hover:-translate-y-1 hover:border-indigo-600 hover:shadow-lg"
                  >
                    {campus}
                  </button>
                ))}
              </div>
            </section>
          </main>
        </div>
      );

    // STEP: Main categories for selected campus
    case "selectMain":
      if (!selectedCampus) return null;

      return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900">
          <Header onOpenHistory={openHistory} />
          <main className="mx-auto max-w-6xl px-6 py-10 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Selected campus</p>
                <h2 className="text-2xl font-semibold">{selectedCampus}</h2>
              </div>
              <button
                onClick={goHome}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                ← Change campus
              </button>
            </div>

            <p className="text-base text-slate-600">
              Choose the area that best matches what you want to report or
              share.
            </p>

            <div className="mt-2 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {MAIN_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleSelectMain(cat.id)}
                  className={`group flex flex-col items-start rounded-2xl text-left text-white shadow-lg transition hover:-translate-y-1 hover:shadow-2xl ${cat.color} ${
                    "compact" in cat && cat.compact ? "p-5" : "p-7"
                  }`}
                >
                  <h3 className="text-xl font-semibold">{cat.title}</h3>
                  <p className="mt-2 text-sm opacity-90">{cat.description}</p>
                  <span className="mt-3 text-xs font-semibold text-blue-100 group-hover:text-white">
                    Select →
                  </span>
                </button>
              ))}
            </div>

            {message && (
              <p className="mt-1 text-sm text-slate-600">{message}</p>
            )}
          </main>
        </div>
      );

    // STEP: Subcategories
    case "selectSub": {
      if (!selectedCampus || !selectedMain) return null;

      const mainCategory = MAIN_CATEGORIES.find(
        (m) => m.id === selectedMain
      )!;
      const subs = SUBCATEGORIES[selectedMain];

      return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900">
          <Header onOpenHistory={openHistory} />
          <main className="mx-auto max-w-6xl px-6 py-10 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-600">
                  Campus:{" "}
                  <span className="font-semibold">{selectedCampus}</span>
                </p>
                <h2 className="text-2xl font-semibold">
                  Choose a subcategory under {mainCategory.title}
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStep("selectMain")}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  ← Back to categories
                </button>
                <button
                  onClick={goHome}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Change campus
                </button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {subs.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSelectSub(s)}
                  className="rounded-2xl border border-slate-200 bg-white p-4 text-left text-base shadow-md transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {s}
                </button>
              ))}
            </div>
          </main>
        </div>
      );
    }

    // STEP: Form
    case "fillForm": {
      if (!selectedCampus || !selectedMain || !selectedSub) return null;

      const mainForForm = MAIN_CATEGORIES.find(
        (m) => m.id === selectedMain
      )!;

      return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900">
          <Header onOpenHistory={openHistory} />
          <main className="mx-auto max-w-4xl px-6 py-10 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-600">
                  Campus:{" "}
                  <span className="font-semibold">{selectedCampus}</span>
                </p>
                <h2 className="text-2xl font-semibold">
                  {mainForForm.title} · {selectedSub}
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStep("selectSub")}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  ← Change subcategory
                </button>
                <button
                  onClick={goHome}
                  className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                >
                  Start over
                </button>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg"
            >
              {/* Name / Anonymous */}
              <div>
                <label className="mb-1 block font-medium">
                  Your name (optional)
                </label>
                <input
                  type="text"
                  value={anonymous ? "" : name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={anonymous}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:ring-2 focus:ring-indigo-600 disabled:bg-slate-50"
                  placeholder="Enter your name or select anonymous below"
                />
                <label className="mt-2 flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  Submit as anonymous
                </label>
              </div>

              {/* Location */}
              <div>
                <label className="mb-1 block font-medium">
                  Location (if needed)
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Building, floor, room, or area"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1 block font-medium">
                  Description
                  <span className="ml-1 text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What happened? When and where? Include any details that will help staff respond."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              {/* Priority */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={priority}
                  onChange={(e) => setPriority(e.target.checked)}
                />
                <span className="text-sm font-medium text-rose-700">
                  Mark as urgent / needs immediate help
                </span>
              </div>

              {message && (
                <p className="text-sm text-slate-600">{message}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-700 py-3 text-lg font-semibold text-white transition hover:bg-indigo-800"
              >
                Submit Request
              </button>
            </form>
          </main>
        </div>
      );
    }

    // STEP: History page
    case "history":
      return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 via-slate-50 to-white text-slate-900">
          <Header onOpenHistory={openHistory} />
          <main className="mx-auto max-w-6xl px-6 py-10 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-semibold">History of Requests</h2>
              <button
                onClick={goHome}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
              >
                ← Back to campus selection
              </button>
            </div>

            <RequestHistory requests={requests} onCancel={handleCancel} />
          </main>
        </div>
      );

    default:
      return null;
  }
}

export default App;
