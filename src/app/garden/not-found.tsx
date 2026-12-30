import { GardenDataState } from "@/components/garden/GardenDataState";
import { GardenShell } from "@/components/garden/GardenShell";

export const metadata = { title: "Page not found" };

export default function GardenNotFound() {
  return (
    <GardenShell eyebrow="Garden Library" title="Nothing planted here.">
      <GardenDataState
        title="Page not found"
        message="That plant or section isn't in the library. It may have been renamed or removed."
      />
    </GardenShell>
  );
}
