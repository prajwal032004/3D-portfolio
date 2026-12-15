/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

export function PageHead({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="head">
      <h1 data-split>{title}</h1>
      {children && <p className="lead" data-intro>{children}</p>}
    </header>
  );
}

export function Next({ href, label, title, car = "gt500" }: { href: string; label: string; title: string; car?: string }) {
  return (
    <Link href={href} className="next" data-rise><span>{label}</span><strong>{title}</strong><img src={`/cars/${car}.webp`} alt="" width={760} height={300} loading="lazy" /></Link>
  );
}
