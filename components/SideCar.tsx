/* eslint-disable @next/next/no-img-element */
/** The GT500 from the side. The wheels are separate pictures, so they can roll (animate --roll, in degrees). */
export default function SideCar({ lights = false }: { lights?: boolean }) {
  return (
    <div className={`side ${lights ? "side--lit" : ""}`} aria-hidden>
      <i className="side__shade" />
      {lights && <><i className="side__pool" /><i className="side__tail" /></>}
      <img className="side__body" src="/cars/side-body.webp" alt="" width={1200} height={380} />
      <img className="side__wheel" src="/cars/side-wheel.webp" alt="" width={240} height={240} />
      <img className="side__wheel side__wheel--f" src="/cars/side-wheel.webp" alt="" width={240} height={240} />
      {lights && <i className="side__lamp" />}
    </div>
  );
}
