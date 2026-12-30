import { cache } from "react";
import {
  getPlantRows,
  getSectionRows,
  spriteUrl,
  type PlantRow,
  type SectionRow,
} from "@/lib/garden/source";
import { uniqueSlugs } from "@/lib/garden/slug";
import { plantsInSection } from "@/lib/garden/sections";
import type { GardenLibrary, Plant, SectionRef } from "@/lib/garden/types";

function normalizePlant(
  row: PlantRow,
  slug: string,
  sectionsById: Map<string, SectionRef>,
): Plant {
  return {
    id: row.id,
    slug,
    name: row.name,
    notes: row.notes?.trim() ?? "",
    care: row.care?.trim() ?? "",
    tags: row.tags,
    iconImageUrl: row.sprite_path ? spriteUrl(row.sprite_path) : undefined,
    sections: [...row.garden_plant_sections]
      .sort((a, b) => a.position - b.position)
      .flatMap((link) => sectionsById.get(link.section_id) ?? []),
  };
}

function toSectionRef(row: SectionRow, slug: string): SectionRef {
  return { id: row.id, slug, name: row.name };
}

// Cached per request, so a page and its metadata share one load.
export const getGardenLibrary = cache(async (): Promise<GardenLibrary> => {
  const [sectionRows, plantRows] = await Promise.all([getSectionRows(), getPlantRows()]);

  const sectionSlugs = uniqueSlugs(sectionRows);
  const plantSlugs = uniqueSlugs(plantRows);
  const sectionsById = new Map(
    sectionRows.map((row, index) => [row.id, toSectionRef(row, sectionSlugs[index])]),
  );

  const plants = plantRows
    .map((row, index) => normalizePlant(row, plantSlugs[index], sectionsById))
    .sort((a, b) => a.name.localeCompare(b.name));

  const sections = sectionRows
    .map((row, index) => ({
      ...toSectionRef(row, sectionSlugs[index]),
      description: row.description?.trim() ?? "",
      sizeSqFt: row.size_sq_ft ?? undefined,
      plantCount: plantsInSection(plants, row.id).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return { plants, sections };
});
