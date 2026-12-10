import { useCallback, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

const EASE_OUT = "cubic-bezier(.1,.9,.2,1)";
const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * The Metro press "tilt": the surface rotates in 3D toward the point of
 * contact and settles back (~200ms), the same feedback the tiles use.
 * Returns an onPointerDown handler to spread onto any pressable element.
 *
 *   const tilt = useTilt();
 *   <button className="c-btn" {...tilt}>button</button>
 */
export function useTilt<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T | null>(null);

  const onPointerDown = useCallback((e: ReactPointerEvent<T>) => {
    const el = e.currentTarget;
    if (reduced()) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = `transform 100ms ${EASE_OUT}`;
    el.style.transform =
      `perspective(800px) rotateX(${(-py * 10).toFixed(2)}deg) ` +
      `rotateY(${(px * 10).toFixed(2)}deg) scale(.985)`;
    const back = () => {
      el.style.transition = `transform 200ms ${EASE_OUT}`;
      el.style.transform = "perspective(800px) rotateX(0) rotateY(0) scale(1)";
      window.removeEventListener("pointerup", back);
      window.removeEventListener("pointercancel", back);
    };
    window.addEventListener("pointerup", back);
    window.addEventListener("pointercancel", back);
  }, []);

  return { ref, onPointerDown } as const;
}
