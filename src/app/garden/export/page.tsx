import { GardenShell } from "@/components/garden/GardenShell";
import { ExportPanel } from "@/components/garden/ExportPanel";
import { getGardenLibrary } from "@/lib/garden/normalize";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Garden Export",
  description: "The garden library as plain text.",
};

export default async function ExportPage() {
  const { plants, sections } = await getGardenLibrary();

  return (
    <GardenShell
      eyebrow="Export"
      title="Plain text, ready for reuse."
      intro="A simple copy surface for bringing the garden into ChatGPT or any other text-first workflow."
    >
      <ExportPanel plants={plants} sections={sections} />
    </GardenShell>
  );
}
