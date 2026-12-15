/* eslint-disable @next/next/no-img-element */
import { seo } from "@/lib/seo";
import PenStage from "@/components/PenStage";
import WritingDesk from "@/components/WritingDesk";
import { Next, PageHead } from "@/components/ui";

export const metadata = seo("/pens/", "Pens", "Pick a Parker pen, write on the sheet with your mouse or finger, and watch your handwriting turn into text.");

export default function Pens() {
  return (
    <div className="night">
      <PageHead title="Pick a pen and write">Choose one of the Parkers, write on the sheet with your mouse or finger, and read it back as text underneath.</PageHead>
      <WritingDesk />
      <section className="sec"><h2 data-split>The pen case</h2><p className="lead" data-rise>More than fifteen Parkers, each in its original case. Click a pen to lift it out and uncap it.</p></section>
      <PenStage />
      <section className="sec two">
        <img src="/gallery/parker-pens.jpg" alt="Parker pens laid out in their original cases" width={720} height={1280} loading="lazy" style={{ aspectRatio: "4 / 5", objectFit: "cover" }} data-rise />
        <div><h2 data-split>Golds, chromes and classic reds</h2><p className="lead" data-rise>The full set, laid out on a white sheet: ballpoints and rollers in gold, steel, burgundy and black.</p></div>
      </section>
      <Next href="/album/" label="Next room" title="Album" car="p964" />
    </div>
  );
}
