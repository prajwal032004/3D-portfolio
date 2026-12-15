import { seo } from "@/lib/seo";
import AlbumWall from "@/components/AlbumWall";
import { Next, PageHead } from "@/components/ui";
export const metadata = seo("/album/", "Album", "Photos of Pavan Kalyan, his die-cast car collection, hand-built showrooms, plants and Parker pens.");
export default function Album() {
  return (<div className="night"><PageHead title="Album">Me, when I&apos;m not holding a tiny car. And quite a few tiny cars.</PageHead><AlbumWall /><Next href="/contact/" label="Next" title="Say hello" car="mustang69" /></div>);
}
