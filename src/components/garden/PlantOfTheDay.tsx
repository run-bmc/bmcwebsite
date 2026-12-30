import Image from "next/image";
import Link from "next/link";
import type { Plant } from "@/lib/garden/types";

// The day turns over at midnight where the garden is, not at midnight UTC.
const gardenDate = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" });

function getDayIndex(total: number) {
  const dayNumber = Date.parse(gardenDate.format(new Date())) / 86_400_000;
  return dayNumber % total;
}

export function PlantOfTheDay({ plants }: { plants: Plant[] }) {
  if (plants.length === 0) {
    return null;
  }

  const plant = plants[getDayIndex(plants.length)];

  return (
    <Link
      href={`/garden/plants/${plant.slug}`}
      className="garden-surface group relative block overflow-hidden px-6 py-6 transition duration-300"
    >
      <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="garden-eyebrow">
            Plant of the Day
          </p>
          <div className="mt-4 flex items-center gap-4">
            <div className="garden-icon-frame relative h-20 w-20 overflow-hidden">
              {plant.iconImageUrl ? (
                <Image
                  src={plant.iconImageUrl}
                  alt={plant.name}
                  fill
                  sizes="80px"
                  className="object-cover [image-rendering:pixelated]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[42px]">
                  ✿
                </div>
              )}
            </div>
            <div>
              <h2 className="garden-heading text-[2.6rem]">
                {plant.name}
              </h2>
              {plant.sections.length > 0 ? (
                <p className="mt-2 text-sm text-[#dbe2d7]">
                  {plant.sections.map((section) => section.name).join(", ")}
                </p>
              ) : null}
            </div>
          </div>
          <p className="mt-5 line-clamp-3 max-w-xl text-[15px] leading-7 text-[#e0e5dc]">
            {plant.notes || plant.care || "A quiet resident of the garden library."}
          </p>
        </div>
        <div className="garden-pill self-start transition md:self-auto group-hover:-translate-y-px">
          Open plant record
        </div>
      </div>
    </Link>
  );
}
