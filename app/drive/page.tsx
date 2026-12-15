import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Drive", robots: { index: false }, alternates: { canonical: "/garage/" } };

// The game now lives on the garage page. This keeps old links working.
export default function Drive() {
  return (
    <div className="night">
      <script dangerouslySetInnerHTML={{ __html: `location.replace("/garage/#drive")` }} />
      <PageHead title="The game moved">It&apos;s parked in the garage now.</PageHead>
      <section className="sec" style={{ marginTop: 40 }}><Link className="btn btn--main" href="/garage/#drive">Go to the game</Link></section>
    </div>
  );
}
