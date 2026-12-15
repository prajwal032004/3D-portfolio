"use client";
import { useEffect, useRef, useState } from "react";

/** mounted: becomes true once the element gets near the viewport (and stays true).
 *  visible: true only while it is on screen — used to pause 3D render loops. */
export function useNearView<T extends HTMLElement>(margin = "300px") {
  const ref = useRef<T>(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: margin });
    const on = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    near.observe(el);
    on.observe(el);
    return () => { near.disconnect(); on.disconnect(); };
  }, [margin]);
  return { ref, mounted, visible };
}
