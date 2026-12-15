"use client";
import { useEffect, useRef } from "react";

/** Plays only while on screen; downloads nothing until then. */
export default function LazyVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.controls = true; return; }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <video ref={v} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none" width={1280} height={720} controlsList="nodownload" disablePictureInPicture />;
}
