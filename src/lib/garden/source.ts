import { gardenConfig } from "@/config/garden";

export type SectionRow = {
  id: string;
  name: string;
  description: string | null;
  size_sq_ft: number | null;
};

export type PlantRow = {
  id: string;
  name: string;
  notes: string | null;
  care: string | null;
  tags: string[];
  sprite_path: string | null;
  garden_plant_sections: { section_id: string; position: number }[];
};

const TIMEOUT_MS = 10_000;

async function fetchRows<Row>(table: string, select: string): Promise<Row[]> {
  const params = new URLSearchParams({ select, order: "created_at,id" });
  const response = await fetch(`${gardenConfig.url}/rest/v1/${table}?${params}`, {
    headers: { apikey: gardenConfig.publishableKey },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Garden data request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export function getSectionRows() {
  return fetchRows<SectionRow>("garden_sections", "id,name,description,size_sq_ft");
}

export function getPlantRows() {
  return fetchRows<PlantRow>(
    "garden_plants",
    "id,name,notes,care,tags,sprite_path,garden_plant_sections(section_id,position)",
  );
}

export function spriteUrl(path: string) {
  return `${gardenConfig.url}/storage/v1/object/public/${gardenConfig.spriteBucket}/${path}`;
}
