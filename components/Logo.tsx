import { useId } from "react";

/** PK monogram in dusk colours. The leg of the K is a road running to the horizon. */
export default function Logo({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={className} viewBox="0 0 132 78" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe7a8" /><stop offset=".36" stopColor="#ff9a3d" /><stop offset=".68" stopColor="#ef2f86" /><stop offset="1" stopColor="#7c3dff" /></linearGradient>
      </defs>
      <path fill={`url(#${id})`} fillRule="evenodd" d="M4 4h29c17 0 25 9 25 23S50 51 33 51H23v23H4V4Zm19 16v15h8c6 0 8-3 8-7.500S37 20 31 20h-8Z" />
      <path fill={`url(#${id})`} d="M63 4h19v25L99 4h22L98 35l-9-4-7 9v34H63V4Z" />
      <path fill="#fff" d="m92 36 8 3 29 35H95L88 41Z" />
      <path fill="#ef2f86" d="m95.200 44 2.400 0 1.900 7h-2.700ZM97.800 55.500h3.300l2.600 8.500h-3.800ZM101.200 68h4.500l1.900 6h-5Z" />
    </svg>
  );
}
