"use client";

import { useMemo, useState } from "react";
import { GardenDataState } from "@/components/garden/GardenDataState";
import { PlantCard } from "@/components/garden/GardenCards";
import type { Plant, Section } from "@/lib/garden/types";

type SearchAndFilterBarProps = {
  plants: Plant[];
  sections: Section[];
};

export function SearchAndFilterBar({ plants, sections }: SearchAndFilterBarProps) {
  const [query, setQuery] = useState("");
  const [section, setSection] = useState("all");
  const [tag, setTag] = useState("all");

  const tags = useMemo(() => {
    return Array.from(new Set(plants.flatMap((plant) => plant.tags))).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [plants]);

  const filteredPlants = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return plants.filter((plant) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        plant.name.toLowerCase().includes(normalizedQuery) ||
        plant.notes.toLowerCase().includes(normalizedQuery) ||
        plant.tags.some((item) => item.toLowerCase().includes(normalizedQuery));

      const matchesSection = section === "all" || plant.sections.some((item) => item.slug === section);
      const matchesTag = tag === "all" || plant.tags.includes(tag);

      return matchesQuery && matchesSection && matchesTag;
    });
  }, [plants, query, section, tag]);

  return (
    <div className="space-y-6">
      <section className="garden-panel px-5 py-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(180px,0.7fr)_minmax(180px,0.7fr)]">
          <label className="space-y-2">
            <span className="garden-eyebrow">
              Search
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by plant name, notes, or tag"
              className="garden-field"
            />
          </label>
          <label className="space-y-2">
            <span className="garden-eyebrow">
              Section
            </span>
            <select
              value={section}
              onChange={(event) => setSection(event.target.value)}
              className="garden-field"
            >
              <option value="all">All sections</option>
              {sections.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-2">
            <span className="garden-eyebrow">
              Tag
            </span>
            <select
              value={tag}
              onChange={(event) => setTag(event.target.value)}
              className="garden-field"
            >
              <option value="all">All tags</option>
              {tags.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-4 text-sm text-[#e0e5dc]" role="status">
          Showing {filteredPlants.length} of {plants.length} plants.
        </p>
      </section>

      {filteredPlants.length > 0 ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPlants.map((plant) => (
            <PlantCard key={plant.id} plant={plant} compact />
          ))}
        </section>
      ) : (
        <GardenDataState
          title="No matching plants"
          message="Try a different search, or clear the section and tag filters."
        />
      )}
    </div>
  );
}
