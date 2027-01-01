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
    const dialog = document.getElementById("temple43") as HTMLDialogElement | null;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    const close43 = document.getElementById("close43");
    if (close43 && !close43.onclick) {
      close43.onclick = () => dialog?.close();
    }
    if (!templePromise) {
      templePromise = import("./temple45.ts").catch((err) => {
        templePromise = null;
        throw err;
      });
    }
    void templePromise.then((mod) => {
      if (!dialog || dialog.open) {
        mod.openTemple45();
      }
    });
  });
}
