import { useEffect, useRef, useState } from "react";

/** Counts from 0 to `target` when `active` turns on (ease-out, ~0.9s). */
export function useCountUp(target: number, active = true) {
  const [value, setValue] = useState(active ? 0 : target);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    if (!active) return;
    const start = Date.now();
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / 900);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [active, target]);
  return value;
}
