import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-sky-50/60 px-4 py-10 font-sans text-slate-900">
      <main className="mx-auto flex max-w-4xl flex-col gap-10 rounded-3xl bg-white/90 p-6 shadow-sm ring-1 ring-sky-100 sm:p-10">
        <header className="space-y-4">
          <p className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-sky-800">
            Understanding Your Learning Style
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Calm, confidential space to reflect on how you learn best
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            This site collects information about your learning style and daily study
            sessions. Questions are spread across separate, uncluttered pages with a
            gentle color palette to avoid sensory overload. There are no right or wrong
            answers.
          </p>
          <ul className="mt-2 grid gap-2 text-sm text-slate-600 sm:grid-cols-3">
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Approx. 15–20 minutes for the main questionnaire</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-500" />
              <span>Daily log takes 2–3 minutes after each study session</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-violet-500" />
              <span>Your responses are confidential and stored securely</span>
            </li>
          </ul>
        </header>

        <section className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)]">
          <div className="space-y-4 rounded-2xl bg-sky-50/80 p-5 ring-1 ring-sky-100">
            <h2 className="text-lg font-semibold text-slate-900">
              1. One-time Learning Style Questionnaire
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              A structured set of questions about focus, sensory experiences, planning,
              and learning preferences. You complete this once. Questions are grouped
              into around ten calm, focused pages with a progress bar and clear
              instructions on each step.
            </p>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li>• Around 7–10 short sections</li>
              <li>• Mix of sliders, multiple choice, checkboxes, and ranking</li>
              <li>• Neutral, strengths-based language throughout</li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/quiz"
                className="inline-flex items-center justify-center rounded-full bg-sky-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
              >
                Start main questionnaire
              </Link>
              <p className="text-xs text-slate-500">
                You can pause and resume on the same device.
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl bg-emerald-50/80 p-5 ring-1 ring-emerald-100">
            <h2 className="text-lg font-semibold text-slate-900">
              2. Daily Study Session Log
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              A brief reflection after each study session. You can fill this form as
              many times per day as needed to track focus, environment, and effort.
            </p>
            <ul className="mt-2 space-y-1 text-sm text-slate-600">
              <li>• Takes 2–3 minutes to complete</li>
              <li>• Designed for quick entry on laptop, tablet, or phone</li>
              <li>• Mirrors the structure of your daily log PDF</li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href="/daily-log"
                className="inline-flex items-center justify-center rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                Log a study session
              </Link>
              <p className="text-xs text-slate-500">
                Reusable as often as you need, every day.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-slate-50/80 p-5 ring-1 ring-slate-100">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
            Privacy & Accessibility
          </h2>
          <div className="mt-3 grid gap-4 text-sm text-slate-600 md:grid-cols-3">
            <p>
              • Calm, low-contrast background with high-contrast text for readability.
              No flashing elements, harsh colors, or cluttered question groups.
            </p>
            <p>
              • Only one section of questions is visible at a time, similar to
              platforms like SurveyMonkey, to reduce cognitive load.
            </p>
            <p>
              • Designed for keyboard and screen reader compatibility. Final data is
              sent directly to your secure Google Sheet via a private API route.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
