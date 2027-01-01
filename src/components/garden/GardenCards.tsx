import Image from "next/image";
import Link from "next/link";
import type { Plant, Section } from "@/lib/garden/types";

export function SummaryCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <article className="garden-surface relative overflow-hidden px-5 py-5">
      <p className="garden-eyebrow">{label}</p>
      <p className="garden-heading mt-2.5 text-[3rem]">{value}</p>
      <p className="mt-3 text-sm leading-6 text-[#e0e5dc] sm:text-[15px]">{detail}</p>
    </article>
  );
}

export function LibraryCountsCard({
  plantCount,
  sectionCount,
}: {
  plantCount: number;
  sectionCount: number;
}) {
  return (
    <div className="garden-surface grid grid-cols-2">
      <CountLink href="/garden/plants" label="Plants" value={plantCount} />
      <CountLink href="#sections" label="Sections" value={sectionCount} divided />
    </div>
  );
}

function CountLink({
  href,
  label,
  value,
  divided = false,
}: {
  href: string;
  label: string;
  value: number;
  divided?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`garden-count group flex flex-col justify-center px-5 py-4 ${divided ? "garden-count-divided" : ""}`}
    >
      <span className="garden-heading text-[3rem]">{value}</span>
      <span className="garden-eyebrow mt-1.5 flex items-center gap-2">
        {label}
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          &gt;
        </span>
      </span>
    </Link>
  );
}

export function SectionCard({
  section,
  examplePlant,
}: {
  section: Section;
  examplePlant?: Plant;
}) {
  return (
    <Link
      href={`/garden/sections/${section.slug}`}
      className="garden-surface group block overflow-hidden px-6 py-5 transition duration-300 hover:-translate-y-1"
    >
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-4">
          <PlantSprite plant={examplePlant} compact />
          <div className="min-w-0">
            <p className="garden-eyebrow">
              Garden Section
            </p>
            <h2 className="garden-heading mt-2.5 text-[2.6rem]">
              {section.name}
            </h2>
          </div>
        </div>
        <div className="garden-pill shrink-0">
          {section.plantCount} {section.plantCount === 1 ? "plant" : "plants"}
        </div>
      </div>
      <p className="mt-4 min-h-16 text-[15px] leading-7 text-[#e0e5dc]">
        {section.description || "A quiet patch of the garden with its own texture, light, and rhythm."}
      </p>
      <div className="mt-5 flex items-center justify-between text-sm text-[#d2dacf]">
        <span>{section.sizeSqFt ? `${section.sizeSqFt} sq ft` : "Size unknown"}</span>
        <span className="font-medium text-[#b9d27a] transition group-hover:translate-x-1">
          open
        </span>
      </div>
    </Link>
  );
}

export function PlantCard({
  plant,
  compact = false,
}: {
  plant: Plant;
  compact?: boolean;
}) {
  return (
    <Link
      href={`/garden/plants/${plant.slug}`}
      className="garden-surface group flex h-full flex-col overflow-hidden px-5 py-5 transition duration-300 hover:-translate-y-1"
    >
      <div className="relative flex items-start gap-4">
        <PlantSprite plant={plant} />
        <div className="min-w-0">
          <h3 className="garden-heading text-[2.05rem]">{plant.name}</h3>
          {plant.sections.length > 0 ? (
            <p className="garden-eyebrow mt-2">
              {plant.sections.map((section) => section.name).join(", ")}
            </p>
          ) : null}
        </div>
      </div>
      <p
        className={`mt-4 text-[15px] leading-7 text-[#e0e5dc] ${
          compact ? "line-clamp-3" : "line-clamp-4"
        }`}
      >
        {plant.notes || plant.care || "No notes yet."}
      </p>
      {plant.tags.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {plant.tags.slice(0, compact ? 2 : 4).map((tag) => (
            <span
              key={tag}
              className="garden-pill"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </Link>
  );
}

function PlantSprite({ plant, compact = false }: { plant?: Plant; compact?: boolean }) {
  const frameSize = compact ? "h-14 w-14" : "h-16 w-16";
  const iconSize = compact ? "56px" : "64px";

  if (plant?.iconImageUrl) {
    return (
      <div className={`garden-icon-frame relative shrink-0 overflow-hidden ${frameSize}`}>
        <Image
          src={plant.iconImageUrl}
          alt={plant.name}
          fill
          sizes={iconSize}
          className="object-cover [image-rendering:pixelated]"
        />
      </div>
    );
  }

  return (
    <div
      className={`garden-icon-frame flex shrink-0 items-center justify-center ${frameSize} ${
        compact ? "text-[26px]" : "text-[30px]"
      }`}
    >
      ✿
    </div>
  );
}
