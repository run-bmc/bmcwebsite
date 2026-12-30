"use client";

import { useEffect, useRef } from "react";
import { startCritters } from "@/components/garden/critters/engine";

const CANVAS_CLASS = "absolute top-0 left-0 max-w-none [image-rendering:pixelated]";

/** Page content sits at z-10, between the two layers. */
export function AmbientCritters() {
  const behindRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (behindRef.current && frontRef.current) {
      return startCritters(behindRef.current, frontRef.current);
    }
  }, []);

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        <canvas ref={behindRef} className={CANVAS_CLASS} />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
        <canvas ref={frontRef} className={CANVAS_CLASS} />
      </div>
    </>
  );
}
