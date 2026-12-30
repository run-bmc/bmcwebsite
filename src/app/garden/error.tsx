"use client";

import { useEffect } from "react";
import { GardenDataState } from "@/components/garden/GardenDataState";
import { GardenShell } from "@/components/garden/GardenShell";

export default function GardenError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <GardenShell eyebrow="Garden Library" title="The garden can't be loaded right now.">
      <GardenDataState
        title="Garden data unavailable"
        message="This is usually temporary. Try again in a moment."
      />
      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => retry()}
          className="garden-nav-pill cursor-pointer px-5 py-2.5 text-sm text-[#f0e8d6] transition hover:-translate-y-0.5 hover:text-white"
        >
          Try again
        </button>
      </div>
    </GardenShell>
  );
}
