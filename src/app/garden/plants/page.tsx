import { GardenShell } from "@/components/garden/GardenShell";
import { GardenDataState } from "@/components/garden/GardenDataState";
import { SearchAndFilterBar } from "@/components/garden/SearchAndFilterBar";
import { getGardenLibrary } from "@/lib/garden/normalize";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "All Plants",
  description: "Every plant in Blake McDowall's garden, searchable by name, section, and tag.",
};

export default async function PlantsIndexPage() {
  const { plants, sections } = await getGardenLibrary();

  return (
    <GardenShell
      eyebrow="All Plants"
      title="The full library."
      intro="Search by name, scan by section, and narrow by tags."
    >
      {plants.length > 0 ? (
        <SearchAndFilterBar plants={plants} sections={sections} />
      ) : (
        <GardenDataState
          title="No plant records yet"
          message="No plants in the library yet."
        />
      )}
    </GardenShell>
  );
}
