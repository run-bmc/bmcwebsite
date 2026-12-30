export type SectionRef = {
  id: string;
  slug: string;
  name: string;
};

export type Section = SectionRef & {
  description: string;
  sizeSqFt?: number;
  plantCount: number;
};

export type Plant = {
  id: string;
  slug: string;
  name: string;
  notes: string;
  care: string;
  tags: string[];
  iconImageUrl?: string;
  /** Every section the plant grows in, main one first. */
  sections: SectionRef[];
};

export type GardenLibrary = {
  plants: Plant[];
  sections: Section[];
};
