'use client';

import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import { WorkflowResult } from "@/lib/types";

type FormState = {
  projectName: string;
  niche: string;
  colors: string[];
  fonts: string;
  goal: string;
  tone: string;
};

const DEFAULT_FORM: FormState = {
  projectName: "Pulse Launch 2025",
  niche: "AI-driven design automation",
  colors: ["#4f46e5", "#22d3ee", "#f97316"],
  fonts: "Space Grotesk, Manrope",
  goal: "brand awareness funnel",
  tone: "Futuristic yet human, confident and warm",
};

export default function Home() {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (isSubmitting) return;

      setIsSubmitting(true);
      setError(null);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            projectName: form.projectName.trim(),
            niche: form.niche.trim(),
            brandColors: form.colors.filter(Boolean),
            brandFonts: form.fonts
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean),
            goal: form.goal.trim(),
            tone: form.tone.trim(),
          }),
        });

        if (!response.ok) {
          const payload = await response.json();
          throw new Error(payload.message ?? "Request failed.");
        }

        const payload: WorkflowResult = await response.json();
        setResult(payload);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Unexpected error occurred.";
        setError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [form, isSubmitting],
  );

  const strategyJson = useMemo(() => {
    if (!result) return "";
    return JSON.stringify(result.strategy, null, 2);
  }, [result]);

  const copyStrategy = useCallback(async () => {
    if (!strategyJson) return;
    try {
      await navigator.clipboard.writeText(strategyJson);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  }, [strategyJson]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-6 py-16 md:px-10 lg:px-16">
        <header className="flex flex-col gap-5">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-slate-300">
            Design Arena Automation Suite
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-white md:text-6xl">
            Launch an autonomous AI design pipeline with one brief.
          </h1>
          <p className="max-w-3xl text-lg text-slate-300">
            Feed the system your niche, brand colors, and campaign goals. The
            agents coordinate strategy, static visuals, and motion pieces
            without further input—ready for clients, social drops, or internal
            brand labs.
          </p>
        </header>

        <section className="grid gap-8 lg:grid-cols-[420px,1fr]">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-8 rounded-3xl border border-slate-800 bg-slate-900/30 p-8 shadow-xl shadow-indigo-950/20 backdrop-blur"
          >
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-white">
                1. Launch Parameters
              </h2>
              <p className="text-sm text-slate-400">
                Minimal inputs. The agents extrapolate campaign direction,
                palettes, typography, motion arcs, and deliverables.
              </p>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-200">
                Project Codename
              </span>
              <input
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                value={form.projectName}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    projectName: event.target.value,
                  }))
                }
                placeholder="E.g. Aurora Drop"
                required
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-200">
                Niche / Theme
              </span>
              <input
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                value={form.niche}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    niche: event.target.value,
                  }))
                }
                placeholder="E.g. Sustainable tech accelerator"
                required
              />
            </label>

            <div className="flex flex-col gap-3">
              <span className="text-sm font-medium text-slate-200">
                Brand Palette (hex)
              </span>
              <div className="flex flex-wrap gap-3">
                {form.colors.map((color, index) => (
                  <div
                    key={color + index}
                    className="flex items-center gap-2 rounded-2xl border border-slate-800 bg-slate-950/80 px-3 py-2"
                  >
                    <input
                      type="color"
                      value={color}
                      className="h-10 w-10 cursor-pointer overflow-hidden rounded-xl border-none bg-transparent"
                      onChange={(event) => {
                        const hex = event.target.value;
                        setForm((prev) => {
                          const next = [...prev.colors];
                          next[index] = hex;
                          return { ...prev, colors: next };
                        });
                      }}
                    />
                    <input
                      value={color}
                      onChange={(event) => {
                        const value = event.target.value;
                        setForm((prev) => {
                          const next = [...prev.colors];
                          next[index] = value;
                          return { ...prev, colors: next };
                        });
                      }}
                      className="w-24 bg-transparent text-sm font-mono text-slate-200 outline-none"
                    />
                    {form.colors.length > 1 ? (
                      <button
                        type="button"
                        className="rounded-full border border-slate-700 px-2 text-xs text-slate-400 transition hover:border-red-500/60 hover:text-red-400"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            colors: prev.colors.filter((_, idx) => idx !== index),
                          }))
                        }
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="w-fit rounded-full border border-dashed border-indigo-500/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-indigo-300 transition hover:border-indigo-400 hover:text-indigo-200"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    colors: [...prev.colors, "#10b981"],
                  }))
                }
              >
                Add color
              </button>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-200">
                Preferred Fonts (comma separated)
              </span>
              <input
                className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                value={form.fonts}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    fonts: event.target.value,
                  }))
                }
                placeholder="Space Grotesk, Manrope"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-200">
                Campaign Goal
              </span>
              <textarea
                className="min-h-20 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                value={form.goal}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    goal: event.target.value,
                  }))
                }
                placeholder="Drive trial signups, promote launch, announce partnership..."
                required
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-200">
                Brand Tone
              </span>
              <textarea
                className="min-h-20 rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-base text-white outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/30"
                value={form.tone}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    tone: event.target.value,
                  }))
                }
                placeholder="Describe how the brand should feel."
                required
              />
            </label>

            {error ? (
              <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="relative inline-flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 px-6 py-4 text-sm font-semibold uppercase tracking-widest text-slate-950 shadow-lg shadow-indigo-900/40 transition hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-sky-300/30 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Deploying agents..." : "Generate automated drop"}
            </button>
          </form>

          <div className="space-y-8">
            <section className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/40 p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    2. Strategy Grid
                  </h2>
                  <p className="text-sm text-slate-400">
                    Creative Strategist Agent spins up daily-ready concept
                    briefs, palettes, and prompts.
                  </p>
                </div>
                <button
                  onClick={copyStrategy}
                  className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-indigo-400 hover:text-indigo-200 disabled:opacity-50"
                  disabled={!strategyJson}
                >
                  Copy JSON
                </button>
              </div>
              <pre className="max-h-80 overflow-auto rounded-2xl border border-slate-800 bg-slate-950/80 p-5 text-xs leading-relaxed text-indigo-200 shadow-inner">
                {strategyJson || "Awaiting generation..."}
              </pre>
            </section>

            <section className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/40 p-8">
              <h2 className="text-xl font-semibold text-white">
                3. Visual Designer Output
              </h2>
              <p className="text-sm text-slate-400">
                Static assets rendered in brand palette. Download-ready PNGs
                sized for the selected channels.
              </p>
              <div className="grid gap-6 md:grid-cols-2">
                {result?.visuals.map((asset) => (
                  <article
                    key={asset.id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 shadow-lg shadow-black/30"
                  >
                    <div className="flex gap-2">
                      {asset.colors.map((color) => (
                        <span
                          key={color}
                          className="h-6 w-6 rounded-full border border-slate-800"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-slate-800/60 bg-slate-950/50">
                      <Image
                        src={asset.dataUrl}
                        alt={asset.title}
                        fill
                        priority
                        unoptimized
                        className="object-cover"
                        sizes="(max-width:768px) 100vw, 50vw"
                      />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {asset.title}
                      </h3>
                      <p className="text-xs text-slate-400">{asset.description}</p>
                    </div>
                    <a
                      href={asset.dataUrl}
                      download={`${asset.title.replace(/\s+/g, "-").toLowerCase()}.png`}
                      className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-400/60 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-indigo-200 transition hover:border-indigo-300 hover:text-indigo-100"
                    >
                      Download PNG
                    </a>
                  </article>
                ))}
                {!result && (
                  <div className="rounded-2xl border border-dashed border-slate-700/80 p-6 text-center text-sm text-slate-500">
                    Visual deliverables will land here after generation.
                  </div>
                )}
              </div>
            </section>

            <section className="flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-900/40 p-8">
              <h2 className="text-xl font-semibold text-white">
                4. Motion Agent Reels
              </h2>
              <p className="text-sm text-slate-400">
                Storyboard-aware motion passes exported as looping GIFs ready
                for social tests and quick client approvals.
              </p>
              <div className="grid gap-6 md:grid-cols-2">
                {result?.motions.map((motion) => (
                  <article
                    key={motion.id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4 shadow-lg shadow-black/30"
                  >
                    <div className="relative overflow-hidden rounded-xl border border-slate-800/60 bg-slate-950/50">
                      <Image
                        src={motion.dataUrl}
                        alt={motion.title}
                        width={motion.width}
                        height={motion.height}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {motion.title}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {motion.description}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800/70 bg-slate-950/60 p-3">
                      <p className="mb-1 text-[11px] uppercase tracking-widest text-slate-500">
                        Storyboard
                      </p>
                      <ul className="space-y-1 text-xs text-slate-300">
                        {motion.storyboard.map((note, index) => (
                          <li key={index} className="flex gap-2">
                            <span className="text-slate-500">{index + 1}.</span>
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <a
                      href={motion.dataUrl}
                      download={`${motion.title.replace(/\s+/g, "-").toLowerCase()}.gif`}
                      className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/60 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-emerald-200 transition hover:border-emerald-300 hover:text-emerald-100"
                    >
                      Download GIF
                    </a>
                  </article>
                ))}
                {!result && (
                  <div className="rounded-2xl border border-dashed border-slate-700/80 p-6 text-center text-sm text-slate-500">
                    Motion passes will queue here post generation.
                  </div>
                )}
              </div>
            </section>
          </div>
        </section>
      </div>
    </div>
  );
}
