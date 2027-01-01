import "./origins.css";
import "./portfolio-loader.ts";
import { initAldea } from "./aldea.ts";
import { initCoverFx } from "./cover-fx.ts";

initAldea();
initCoverFx();

let templePromise: Promise<typeof import("./temple45.ts")> | null = null;

const open43 = document.getElementById("open43");
if (open43) {
  open43.addEventListener("click", () => {
    if (!templePromise) {
      templePromise = import("./temple45.ts").catch((err) => {
        templePromise = null;
        throw err;
      });
    }
    void templePromise.then((mod) => {
      mod.openTemple45();
    });
  });
}
