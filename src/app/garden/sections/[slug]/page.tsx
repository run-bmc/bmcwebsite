import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GardenShell } from "@/components/garden/GardenShell";
import { GardenDataState } from "@/components/garden/GardenDataState";
import { PlantCard, SummaryCard } from "@/components/garden/GardenCards";
import { getGardenLibrary } from "@/lib/garden/normalize";
import { plantsInSection } from "@/lib/garden/sections";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/garden/sections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { sections } = await getGardenLibrary();
  const section = sections.find((item) => item.slug === slug);

  if (!section) {
    notFound();
  }

  return {
    title: section.name,
    description: `Plants growing in ${section.name}, part of Blake McDowall's garden.`,
  };
}

export default async function SectionDetailPage({ params }: PageProps<"/garden/sections/[slug]">) {
  const { slug } = await params;
  const { plants, sections } = await getGardenLibrary();
  const section = sections.find((item) => item.slug === slug);

  if (!section) {
    notFound();
  }

  const sectionPlants = plantsInSection(plants, section.id);

  return (
    <GardenShell
      eyebrow="Garden Section"
      title={section.name}
      intro={section.description || "A section-level view of the library, meant for browsing plants in place and in relation to each other."}
    >
      <div className="space-y-8">
        <section className="grid gap-4 md:grid-cols-2">
          <SummaryCard
            label="Plants Here"
            value={sectionPlants.length}
            detail="Plants currently associated with this section."
          />
          <SummaryCard
            label="Footprint"
            value={section.sizeSqFt ? `${section.sizeSqFt}` : "n/a"}
            detail={section.sizeSqFt ? "Square feet." : "No size recorded yet."}
          />
        </section>

        {sectionPlants.length > 0 ? (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sectionPlants.map((plant) => (
              <PlantCard key={plant.id} plant={plant} />
            ))}
          </section>
        ) : (
          <GardenDataState
            title="No plants linked yet"
            message="No plants are recorded in this section yet."
          />
        )}
      </div>
    </GardenShell>
  );
}
