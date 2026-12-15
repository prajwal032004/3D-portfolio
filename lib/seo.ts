import type { Metadata } from "next";
import { profile, siteUrl } from "@/data/profile";

/** Title, description, canonical address and link preview for one page. `image` is a file in /public/og. */
export function seo(path: string, title: string, description: string, image = "home", alt = "Pavan Kalyan beside his name, with a blue Mustang driving past"): Metadata {
  const full = path === "/" ? title : `${title} | ${profile.name}`;
  const pic = { url: `/og/${image}.jpg`, width: 1200, height: 630, alt };
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_IN", siteName: profile.name, url: path, title: full, description, images: [pic] },
    twitter: { card: "summary_large_image", title: full, description, images: [pic] },
  };
}

/** Structured data for search engines. */
const id = `${siteUrl}/#pavan`;
export const person = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": id,
      name: profile.name,
      alternateName: "Pavan Kalyan",
      url: `${siteUrl}/`,
      image: `${siteUrl}${profile.photo}`,
      email: `mailto:${profile.email}`,
      description: "MCA graduate in Bangalore working in Python, web development, software testing and machine learning.",
      address: { "@type": "PostalAddress", addressLocality: "Bangalore", addressRegion: "Karnataka", addressCountry: "IN" },
      alumniOf: [
        { "@type": "CollegeOrUniversity", name: "Atria Institute of Technology, Bengaluru" },
        { "@type": "CollegeOrUniversity", name: "Surana College, Bengaluru" },
      ],
      knowsAbout: ["Python", "Java", "Web development", "Software testing", "Machine learning", "MySQL", "Cybersecurity"],
      knowsLanguage: profile.languages,
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#site`, url: `${siteUrl}/`, name: "Pavan Kalyan", alternateName: profile.name, inLanguage: "en-IN", about: { "@id": id }, author: { "@id": id } },
  ],
};

export const projectData = (slug: string, name: string, description: string, tech: string[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "CreativeWork", name, description, url: `${siteUrl}/projects/${slug}/`, image: `${siteUrl}/og/${slug}.jpg`, keywords: tech.join(", "), author: { "@id": id } },
    {
      "@type": "BreadcrumbList",
      itemListElement: [["Home", "/"], ["Projects", "/projects/"], [name, `/projects/${slug}/`]].map(([n, p], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: siteUrl + p })),
    },
  ],
});
