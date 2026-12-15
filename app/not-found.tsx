/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import SideCar from "@/components/SideCar";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="lost">
      <h1 className="lost__n" aria-label="404, page not found"><span>4</span><img src="/cars/side-wheel.webp" alt="" width={240} height={240} /><span>4</span></h1>
      <div className="lost__copy">
        <h2>The road ends here</h2>
        <p>There&apos;s no page at this address. It may have moved, or the link has a typo.</p>
        <div className="row"><Link className="btn btn--main" href="/">Drive home</Link><Link className="btn" href="/projects/">Projects</Link><Link className="btn" href="/garage/">Garage &amp; Drive</Link><Link className="btn" href="/contact/">Contact</Link></div>
      </div>
      <div className="lost__road" aria-hidden><div className="lost__car"><SideCar lights /></div></div>
    </div>
  );
}
