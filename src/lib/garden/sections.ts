import type { Plant } from "@/lib/garden/types";

export function plantsInSection(plants: Plant[], sectionId: string) {
  return plants.filter((plant) => plant.sections.some((section) => section.id === sectionId));
}
