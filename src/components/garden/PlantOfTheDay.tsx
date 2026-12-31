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
      className="garden-surface flex items-center gap-4 overflow-hidden px-5 py-4 transition duration-300 hover:-translate-y-1"
    >
      <div className="garden-icon-frame relative h-20 w-20 shrink-0 overflow-hidden">
        {plant.iconImageUrl ? (
          <Image
            src={plant.iconImageUrl}
            alt=""
            fill
            sizes="80px"
            className="object-cover [image-rendering:pixelated]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[42px]">✿</div>
        )}
      </div>
      <div className="min-w-0">
        <p className="garden-eyebrow">Plant of the Day</p>
        <h2 className="garden-heading mt-1.5 text-[2.05rem]">{plant.name}</h2>
        <p className="mt-1.5 line-clamp-1 text-[15px] text-[#e0e5dc]">
          {plant.notes || plant.care || "A quiet resident of the garden library."}
        </p>
      </div>
    </Link>
  );
}
