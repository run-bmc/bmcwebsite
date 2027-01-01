import Link from "next/link";
import { GardenDataState } from "@/components/garden/GardenDataState";
import { GardenShell } from "@/components/garden/GardenShell";
import { PlantOfTheDay } from "@/components/garden/PlantOfTheDay";
import { LibraryCountsCard, SectionCard } from "@/components/garden/GardenCards";
import { getGardenLibrary } from "@/lib/garden/normalize";
import { plantsInSection } from "@/lib/garden/sections";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Garden Library",
  description: "A quiet, section-first library for Blake McDowall's garden.",
};

export default async function GardenHomePage() {
  const { plants, sections } = await getGardenLibrary();
  const usedPlantIds = new Set<string>();
  const examplePlantBySectionId = new Map(
    sections.map((section) => {
      const sectionPlants = plantsInSection(plants, section.id);
      const preferred =
        sectionPlants.find((plant) => plant.iconImageUrl && !usedPlantIds.has(plant.id)) ??
        sectionPlants.find((plant) => !usedPlantIds.has(plant.id)) ??
        sectionPlants[0];

      if (preferred) {
        usedPlantIds.add(preferred.id);
      }

      return [section.id, preferred] as const;
    }),
  );

  return (
    <GardenShell
      title="The Gardens at 400 Florence"
      intro="welcome to my garden!"
      floatingTitle
    >
      <div className="space-y-8">
        <section className="grid gap-5 lg:grid-cols-2">
          <LibraryCountsCard plantCount={plants.length} sectionCount={sections.length} />
          <PlantOfTheDay plants={plants} />
        </section>

        {sections.length > 0 ? (
          <section id="sections" className="grid scroll-mt-6 gap-5 lg:grid-cols-2">
            {sections.map((section) => (
              <SectionCard
                key={section.id}
                section={section}
                examplePlant={examplePlantBySectionId.get(section.id)}
              />
            ))}
          </section>
        ) : (
          <GardenDataState
            title="No sections yet"
            message="No garden sections yet."
          />
        )}

        <section className="flex justify-start pt-2">
          <Link
            href="/garden/export"
            className="garden-nav-pill inline-block transition hover:-translate-y-0.5"
          >
            Open export
          </Link>
        </section>
      </div>
    </GardenShell>
  );
}
