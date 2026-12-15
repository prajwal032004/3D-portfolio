# 3D-portfolio

The portfolio of **Pavan Kalyan R**, an MCA graduate in Bangalore: projects, experience and résumé, beside a 3D garage built from a real die-cast collection.

![Pavan Kalyan's portfolio](public/og/home.jpg)

## What's on the site

- **Home:** an opening portrait, a wall of twelve 3D showrooms, projects, experience and skills. The loading screen is a Mustang whose headlights switch the name on.
- **Projects:** a drive along a 3D road with a billboard per project, and a page for each one with a small demo.
- **Garage & Drive:** a car studio with paint colours, 72 cars on the wall, and a driving game with four cars, a race against the clock and free driving.
- **Pens:** write on the sheet with a mouse or finger and see it read back as text. The reader runs in the browser, so nothing is uploaded.
- **Plants, Album, Résumé and Contact.**

## Built with

Next.js 15 (static export), React 19, TypeScript, three.js with React Three Fiber, GSAP and Lenis.

## Run it

Needs Node 20 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # writes the finished site to out/
```

## Deploy

**Vercel:** import the repository and deploy. The live address is picked up for link previews, canonical links and the sitemap.

**Any other host:** set the address, build, then upload `out/`.

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com npm run build
```

## Where things are

| To change | Open |
| --- | --- |
| Text, contact details, projects, skills | `data/profile.ts` |
| Cars, colours and model credits | `data/cars.ts` |
| Pens | `data/pens.ts` |
| Search titles and link previews | `lib/seo.ts` and `public/og/` |
| Project pictures (currently illustrations) | `public/projects/` |
| Driving game | `components/DriveGame.tsx`, `components/three/DioramaDrive.tsx`, `lib/engine.ts` |

## Copyright

© 2026 Prajwal A B ([@prajwal032004](https://github.com/prajwal032004)). All rights reserved. See [LICENSE](LICENSE).

Photos, videos and personal details belong to Pavan Kalyan R. The 3D models belong to their authors and are credited on the site's credits page.
