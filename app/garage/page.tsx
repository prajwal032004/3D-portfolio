/* eslint-disable @next/next/no-img-element */
import { seo } from "@/lib/seo";
import DriveGame from "@/components/DriveGame";
import LazyVideo from "@/components/LazyVideo";
import Studio from "@/components/Studio";
import Velvet from "@/components/Velvet";
import Wall from "@/components/Wall";
import { Next } from "@/components/ui";

export const metadata = seo("/garage/", "Garage & Drive", "Turn a car around in the 3D studio, walk past twelve showrooms with 72 cars, and drive a Mustang GT500 in a free browser game.", "garage", "A blue Mustang driving through a sunset parking lot lined with showrooms");

const REAL = [
  ["/gallery/hw-grid-1.jpg", "One car in every cubby", "Tall blue-lit cabinet with one die-cast car in every cubby"],
  ["/gallery/hw-garage.jpg", "The two-storey garage", "Two-storey Hot Wheels garage with a skull-lit workshop"],
  ["/gallery/hw-gold-vault.jpg", "The gold vault", "Gold-lit vault above a red velvet stage of die-cast cars"],
  ["/gallery/showroom-mclaren.jpg", "The stepped showroom", "Stepped shelves of miniature brand showrooms beside hanging plants"],
  ["/gallery/supra-1995.jpg", "1995 Toyota Supra", "A 1995 Toyota Supra die-cast in its display case"],
  ["/gallery/hw-convertibles.jpg", "Convertibles on velvet", "Convertible die-cast cars on a velvet stage"],
];

export default function Garage() {
  return (
    <div className="night">
      <Studio><h1 data-split>Garage</h1><p data-intro>Twenty cars you can walk around. Drag to spin, pick a paint, or jump to the <a href="#wall">showrooms</a> and the <a href="#drive">driving game</a>.</p></Studio>
      <section className="sec"><h2 data-split>Twelve showrooms, 72 cars</h2><p className="lead" data-rise>My die-casts live in LED-lit showrooms, one for each marque. Here&apos;s the wall in 3D. Choose a showroom to walk up to it, then open any named car in the studio.</p></section>
      <Wall />
      <section className="sec"><h2 data-split>Now drive one</h2><p className="lead" data-rise>The parking lot on my desk, built at life size. Race the gates against the clock or just drift around.</p></section>
      <DriveGame />
      <section className="sec two">
        <LazyVideo src="/videos/diorama.mp4" poster="/videos/diorama.jpg" label="Video of the real parking-lot diorama" />
        <div><h2 data-split>The real one fits on a desk</h2><p className="lead" data-rise>Painted bays, a green kerb, a loaded car transporter and hand-placed 1:64 people, in front of the Defender and Toyota showrooms.</p></div>
      </section>
      <section className="sec">
        <h2 data-split>The real collection</h2>
        <div className="trio" data-rise="kids">{REAL.slice(0, 3).map(([s, t, a]) => <figure key={s}><img src={s} alt={a} width={720} height={1280} loading="lazy" /><figcaption>{t}</figcaption></figure>)}</div>
      </section>
      <section className="sec two two--flip">
        <div><h2 data-split>A walk along the shelves</h2><p className="lead" data-rise>Every showroom is hand-built, with its own sign, lighting and row of cars.</p></div>
        <LazyVideo src="/videos/showroom-tour.mp4" poster="/videos/showroom-tour.jpg" label="Video tour of the real showroom wall" />
      </section>
      <section className="sec"><div className="trio" data-rise="kids">{REAL.slice(3).map(([s, t, a]) => <figure key={s}><img src={s} alt={a} width={720} height={1280} loading="lazy" /><figcaption>{t}</figcaption></figure>)}</div></section>
      <section className="sec two">
        <Velvet />
        <div><h2 data-split>The velvet stage</h2><p className="lead" data-rise>The centrepiece of my Hot Wheels garage is a red velvet stage under purple light. This is a 3D tribute to it: a die-cast custom on folded cloth. Drag it.</p></div>
      </section>
      <Next href="/plants/" label="Next room" title="Plants" car="miata" />
    </div>
  );
}
