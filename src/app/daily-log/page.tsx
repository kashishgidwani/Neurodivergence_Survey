"use client";

import { useState } from "react";
import Link from "next/link";

type DailyLogState = {
  participantId: string;
  sessionNumber: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  noiseLevel: string;
  lighting: string;
  roomTemperature: string;
  whoElsePresent: string;
  primarySubject: string;
  activityTypes: string[];
  activityOther: string;
  contentFormat: string;
  difficulty: string;
  plannedOrSpontaneous: string;
};

const initialState: DailyLogState = {
  participantId: "",
  sessionNumber: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  noiseLevel: "",
  lighting: "",
  roomTemperature: "",
  whoElsePresent: "",
  primarySubject: "",
  activityTypes: [],
  activityOther: "",
  contentFormat: "",
  difficulty: "",
  plannedOrSpontaneous: "",
};

export default function DailyLogPage() {
  const [form, setForm] = useState<DailyLogState>(initialState);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleChange = (field: keyof DailyLogState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");

    try {
      const res = await fetch("/api/daily-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }

      setStatus("success");
      setForm(initialState);
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-emerald-50/60 px-4 py-8 text-slate-900">
      <main className="mx-auto flex max-w-3xl flex-col gap-6 rounded-3xl bg-white/90 p-4 shadow-sm ring-1 ring-emerald-100 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-700">
              Daily Study Session Log
            </p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
              Quick 2–3 minute check-in
            </h1>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Complete this immediately after each study session. This version mirrors
              your PDF log but is optimized for calm, fast data entry.
            </p>
          </div>
          <Link
            href="/"
            className="hidden text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-700 hover:underline sm:inline-block"
          >
            Home
          </Link>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl bg-white/80 p-4 ring-1 ring-emerald-100"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Participant ID
              </label>
              <input
                type="text"
                value={form.participantId}
                onChange={(e) => handleChange("participantId", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Session #
              </label>
              <input
                type="number"
                min={1}
                value={form.sessionNumber}
                onChange={(e) => handleChange("sessionNumber", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => handleChange("date", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Start Time
              </label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => handleChange("startTime", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                End Time
              </label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => handleChange("endTime", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="h-px bg-emerald-100" />

          <div className="space-y-4 border-t border-emerald-100 pt-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Study Location
              </label>
              <select
                value={form.location}
                onChange={(e) => handleChange("location", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">Choose…</option>
                <option>Home - Own room (quiet)</option>
                <option>Home - Own room (some noise)</option>
                <option>Home - Shared space</option>
                <option>Library - Silent study area</option>
                <option>Library - General/group area</option>
                <option>Café or restaurant</option>
                <option>Classroom/study hall</option>
                <option>Outdoors</option>
                <option>Public transport</option>
                <option>Other</option>
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Noise Level
                </label>
                <select
                  value={form.noiseLevel}
                  onChange={(e) => handleChange("noiseLevel", e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Choose…</option>
                  <option>1 - Complete silence</option>
                  <option>2 - Very quiet (occasional soft sounds)</option>
                  <option>3 - Moderate (background music, distant conversation)</option>
                  <option>4 - Noisy (frequent interruptions, loud sounds)</option>
                  <option>5 - Very noisy (constant loud sounds)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Lighting
                </label>
                <select
                  value={form.lighting}
                  onChange={(e) => handleChange("lighting", e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Choose…</option>
                  <option>Natural daylight only</option>
                  <option>Natural + artificial light</option>
                  <option>Artificial light only - warm (lamps)</option>
                  <option>Artificial light only - cool (fluorescent/LED)</option>
                  <option>Dim/low light</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Room Temperature
                </label>
                <select
                  value={form.roomTemperature}
                  onChange={(e) =>
                    handleChange("roomTemperature", e.target.value)
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Choose…</option>
                  <option>Too cold</option>
                  <option>Slightly cool</option>
                  <option>Comfortable</option>
                  <option>Slightly warm</option>
                  <option>Too hot</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Who else was present?
              </label>
              <select
                value={form.whoElsePresent}
                onChange={(e) => handleChange("whoElsePresent", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">Choose…</option>
                <option>Completely alone</option>
                <option>Others present but in different room</option>
                <option>1-2 people in same room (quiet)</option>
                <option>3+ people in same room</option>
                <option>Busy public space (many people)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Primary Subject / Topic
              </label>
              <input
                type="text"
                value={form.primarySubject}
                onChange={(e) => handleChange("primarySubject", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700">
                Activity Type (check all that apply)
              </label>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {[
                  "Reading textbook/articles",
                  "Watching video lectures/tutorials",
                  "Listening to audio (podcasts, recorded lectures)",
                  "Problem-solving (math, coding, etc.)",
                  "Writing (essays, assignments, summaries)",
                  "Taking notes/outlining",
                  "Reviewing/memorizing",
                  "Practicing/applying skills",
                  "Research (finding sources)",
                  "Group discussion/study",
                ].map((label) => {
                  const checked = form.activityTypes.includes(label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setForm((prev) => {
                          const exists = prev.activityTypes.includes(label);
                          return {
                            ...prev,
                            activityTypes: exists
                              ? prev.activityTypes.filter((v) => v !== label)
                              : [...prev.activityTypes, label],
                          };
                        });
                      }}
                      className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-left text-xs transition ${
                        checked
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                          : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60"
                      }`}
                    >
                      <span>{label}</span>
                      <span
                        className={`flex h-3.5 w-3.5 items-center justify-center rounded border ${
                          checked
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-slate-300 bg-white text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-xs text-slate-700">Other:</span>
                <input
                  type="text"
                  value={form.activityOther}
                  onChange={(e) => handleChange("activityOther", e.target.value)}
                  className="h-8 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="Optional extra activity"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700">
                Content Format (primary)
              </label>
              <select
                value={form.contentFormat}
                onChange={(e) => handleChange("contentFormat", e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="">Choose…</option>
                <option>Text-heavy (books, articles, PDFs)</option>
                <option>Visual-heavy (diagrams, charts, videos)</option>
                <option>Audio-based</option>
                <option>Hands-on/practical</option>
                <option>Mixed media</option>
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Difficulty of material
                </label>
                <select
                  value={form.difficulty}
                  onChange={(e) => handleChange("difficulty", e.target.value)}
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Choose…</option>
                  <option>1 - Very easy; review</option>
                  <option>2 - Easy; familiar concepts</option>
                  <option>3 - Moderate; some new material</option>
                  <option>4 - Challenging; mostly new</option>
                  <option>5 - Very difficult; completely new/complex</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  Was this session…
                </label>
                <select
                  value={form.plannedOrSpontaneous}
                  onChange={(e) =>
                    handleChange("plannedOrSpontaneous", e.target.value)
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Choose…</option>
                  <option>Planned/scheduled</option>
                  <option>Spontaneous/unplanned</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <p className="text-xs text-slate-500">
              After wiring, each submission will be sent to your Google Sheet. For now,
              this form just demonstrates the calm layout.
            </p>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex items-center justify-center rounded-full bg-emerald-700 px-4 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {status === "submitting" ? "Submitting…" : "Save session"}
            </button>
          </div>

          {status === "success" && (
            <p className="text-xs text-emerald-700">
              Session saved locally. In production this will also write to your study log
              Google Sheet.
            </p>
          )}
          {status === "error" && (
            <p className="text-xs text-red-600">
              Something went wrong. Please try again.
            </p>
          )}
        </form>
      </main>
    </div>
  );
}

