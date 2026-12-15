/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { projects } from "@/data/profile";

export default function ProjectCards({ skip }: { skip?: string }) {
  return (
    <div className="pcards">
      {projects.filter((p) => p.slug !== skip).map((p) => (
        <Link key={p.slug} href={`/projects/${p.slug}/`} className="pcard" style={{ "--c": p.color } as React.CSSProperties} data-rise>
          <div><h3>{p.name}</h3><p>{p.line}</p><ul>{p.tech.slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul></div>
          <img src={p.shots[0]} alt="" width={1280} height={800} loading="lazy" />
        </Link>
      ))}
    </div>
  );
}
