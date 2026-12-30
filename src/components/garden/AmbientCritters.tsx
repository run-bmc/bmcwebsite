"use client";

import { useEffect, useRef } from "react";
import { startCritters } from "@/components/garden/critters/engine";

export function AmbientCritters() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      return startCritters(canvasRef.current);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-[2] max-w-none [image-rendering:pixelated]"
    />
  );
}
