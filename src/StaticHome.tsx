import { Dive } from "./Dive.tsx";
import { RaizHome } from "./RaizHome.tsx";
import { SiteFooter, SiteHeader } from "./SiteChrome.tsx";

export function StaticHome() {
  return (
    <>
      <SiteHeader portfolio />
      <Dive home />
      <main id="main" data-portfolio="inicio">
        <RaizHome />
      </main>
      <SiteFooter />
    </>
  );
}
