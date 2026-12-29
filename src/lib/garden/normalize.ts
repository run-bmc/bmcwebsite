import {
  getPlantRows,
  getSectionRows,
  spriteUrl,
  type PlantRow,
  type SectionRow,
} from "@/lib/garden/source";
import { slugify } from "@/lib/garden/slug";
import type { GardenLibrary, Plant, Section } from "@/lib/garden/types";

function normalizeSection(row: SectionRow): Section {
  return {
    id: row.id,
    slug: slugify(row.name),
    name: row.name,
    description: row.description?.trim() ?? "",
    sizeSqFt: row.size_sq_ft ?? undefined,
    plantCount: 0,
  };
}

function normalizePlant(row: PlantRow, sectionsById: Map<string, Section>): Plant {
  // The pages show one section per plant: the first one listed.
  const [first] = [...row.garden_plant_sections].sort((a, b) => a.position - b.position);
  const section = first && sectionsById.get(first.section_id);

  return {
    id: row.id,
    slug: slugify(row.name),
    name: row.name,
    notes: row.notes?.trim() ?? "",
    care: row.care?.trim() ?? "",
    locationName: section?.name,
    locationSlug: section?.slug,
    tags: row.tags,
    iconImageUrl: row.sprite_path ? spriteUrl(row.sprite_path) : undefined,
    sectionId: section?.id,
  };
}

export async function getGardenLibrary(): Promise<GardenLibrary> {
  const [sectionRows, plantRows] = await Promise.all([getSectionRows(), getPlantRows()]);

  const sections = sectionRows.map(normalizeSection).sort((a, b) => a.name.localeCompare(b.name));
  const sectionsById = new Map(sections.map((section) => [section.id, section]));
  const plants = plantRows
    .map((row) => normalizePlant(row, sectionsById))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    plants,
    sections: sections.map((section) => ({
      ...section,
      plantCount: plants.filter((plant) => plant.sectionId === section.id).length,
    })),
  };
}
