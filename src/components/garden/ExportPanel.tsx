"use client";

import { useMemo, useState } from "react";
import { plantsInSection } from "@/lib/garden/sections";
import type { Plant, Section } from "@/lib/garden/types";

type ExportMode = "section" | "flat";
type CopyState = "idle" | "copied" | "failed";

const COPY_LABELS: Record<CopyState, string> = {
  idle: "Copy to clipboard",
  copied: "Copied",
  failed: "Copy failed, select the text instead",
};

function summarize(plant: Plant) {
  return plant.notes || plant.care || "No notes yet.";
}

function lineForPlant(plant: Plant) {
  const location = plant.sections.map((section) => section.name).join(", ");
  return [plant.name, location, summarize(plant)].filter(Boolean).join(" — ");
}

function buildGroup(heading: string, plants: Plant[]) {
  return [heading, ...plants.map((plant) => `- ${plant.name}: ${summarize(plant)}`)].join("\n");
}

function buildSectionExport(sections: Section[], plants: Plant[]) {
  const groups = [
    ...sections.map((section) => ({
      heading: section.name,
      plants: plantsInSection(plants, section.id),
    })),
    { heading: "Unassigned", plants: plants.filter((plant) => plant.sections.length === 0) },
  ];

  return groups
    .filter((group) => group.plants.length > 0)
    .map((group) => buildGroup(group.heading, group.plants))
    .join("\n\n");
}

function buildFlatExport(plants: Plant[]) {
  return plants.map((plant) => `- ${lineForPlant(plant)}`).join("\n");
}

export function ExportPanel({
  sections,
  plants,
}: {
  sections: Section[];
  plants: Plant[];
}) {
  const [mode, setMode] = useState<ExportMode>("section");
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const output = useMemo(() => {
    return mode === "section" ? buildSectionExport(sections, plants) : buildFlatExport(plants);
  }, [mode, plants, sections]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(output);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }

    window.setTimeout(() => setCopyState("idle"), 1800);
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="garden-surface px-5 py-5">
        <p className="garden-eyebrow text-[11px] text-[#dbe4d6] uppercase">Export Mode</p>
        <div className="mt-4 flex flex-col gap-3">
          <button
            type="button"
            aria-pressed={mode === "section"}
            onClick={() => setMode("section")}
            className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
              mode === "section"
                ? "border-white/18 bg-[rgba(10,18,14,0.68)] text-[#f7f4ee]"
                : "border-white/10 bg-[rgba(8,15,12,0.44)] text-[#d7ded3]"
            }`}
          >
            Grouped by section
          </button>
          <button
            type="button"
            aria-pressed={mode === "flat"}
            onClick={() => setMode("flat")}
            className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${
              mode === "flat"
                ? "border-white/18 bg-[rgba(10,18,14,0.68)] text-[#f7f4ee]"
                : "border-white/10 bg-[rgba(8,15,12,0.44)] text-[#d7ded3]"
            }`}
          >
            Flat alphabetical list
          </button>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="mt-6 w-full rounded-full border border-white/12 bg-[rgba(8,15,12,0.52)] px-4 py-3 text-sm font-medium text-[#f2ede3] transition hover:-translate-y-px hover:border-white/18"
        >
          {COPY_LABELS[copyState]}
        </button>
      </div>

      <div className="garden-surface px-5 py-5">
        <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap text-sm leading-7 text-[#e0e8d6]">
          {output || "No plants available to export yet."}
        </pre>
      </div>
    </section>
  );
}
