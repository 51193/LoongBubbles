import "./styles.css";
import { ChongyueController, type PetState } from "./pet/stateMachine";
import { mountStudioPanel } from "./studio/studioPanel";

const isTauri = Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__);

async function bootstrap() {
  const app = document.getElementById("app")!;

  // Build pet stage (quiet, no speech bubble!)
  const stage = document.createElement("div");
  stage.className = "pet-stage";

  const fxLayer = document.createElement("div");
  fxLayer.className = "fx-layer";

  const svgWrap = document.createElement("div");
  svgWrap.className = "pet-svg-wrap";

  stage.appendChild(fxLayer);
  stage.appendChild(svgWrap);
  app.appendChild(stage);

  // Right-click context menu
  const menu = document.createElement("div");
  menu.className = "context-menu";
  menu.innerHTML = `
    <button data-act="punch">三连打拳</button>
    <button data-act="stretch">伸个大懒腰</button>
    <button data-act="tea">泡一盏炎国茶</button>
    <button data-act="sleep">小憩片刻</button>
    <button data-act="flip">换个方向</button>
    <hr />
    <button data-act="roam">暂停自主乱跑</button>
    ${isTauri ? '<hr /><button data-act="hide">隐藏到托盘</button>' : ""}
  `;
  document.body.appendChild(menu);

  // Tauri window handle
  let tauriWindow: Awaited<ReturnType<typeof import("@tauri-apps/api/window")["getCurrentWindow"]>> | null = null;
  let LogicalPositionCtor: (typeof import("@tauri-apps/api/dpi"))["LogicalPosition"] | null = null;
  let winPosX = 160;
  let winPosY = 160;
  let screenWidth = 1920;

  if (isTauri) {
    try {
      const winMod = await import("@tauri-apps/api/window");
      const dpiMod = await import("@tauri-apps/api/dpi");
      tauriWindow = winMod.getCurrentWindow();
      LogicalPositionCtor = dpiMod.LogicalPosition;

      const pos = await tauriWindow.outerPosition();
      const monitor = await winMod.currentMonitor();
      const scaleFactor = monitor?.scaleFactor ?? 1;
      winPosX = pos.x / scaleFactor;
      winPosY = pos.y / scaleFactor;
      if (monitor) {
        screenWidth = monitor.size.width / scaleFactor;
      }
    } catch {
      // Fallback safely if window API isn't ready
    }
  }

  let studioPanelEl: (HTMLElement & { updateState?: (s: PetState) => void }) | null = null;

  const controller = new ChongyueController(svgWrap, fxLayer, {
    onMoveWindowDelta: (dx, dy) => {
      if (!tauriWindow || !LogicalPositionCtor) return;
      winPosX += dx;
      winPosY += dy;
      const minX = 16;
      const maxX = Math.max(400, screenWidth - 360);
      if (winPosX <= minX) {
        winPosX = minX;
        controller.setFacing(-1);
      } else if (winPosX >= maxX) {
        winPosX = maxX;
        controller.setFacing(1);
      }
      void tauriWindow.setPosition(new LogicalPositionCtor(Math.round(winPosX), Math.round(winPosY)));
    },
    onStateChange: (s) => {
      studioPanelEl?.updateState?.(s);
    },
  });

  // Mount Visual Polishing Studio when running in browser (npm run dev)
  if (!isTauri) {
    document.body.classList.add("studio-mode");
    document.body.dataset.studioBg = "checker";
    studioPanelEl = mountStudioPanel(app, controller, (scale) => {
      svgWrap.style.transform = `scale(${scale})`;
    }) as HTMLElement & { updateState?: (s: PetState) => void };
  }

  // Pointer interactions
  let pointerDown = false;
  let dragged = false;
  let downX = 0;
  let downY = 0;

  stage.addEventListener("pointerdown", async (e) => {
    if (e.button !== 0) return;
    menu.classList.remove("open");
    pointerDown = true;
    dragged = false;
    downX = e.clientX;
    downY = e.clientY;
  });

  window.addEventListener("pointermove", async (e) => {
    const rect = stage.getBoundingClientRect();
    const isOver =
      e.clientX >= rect.left + 45 &&
      e.clientX <= rect.right - 45 &&
      e.clientY >= rect.top + 55 &&
      e.clientY <= rect.bottom - 25;

    controller.handlePointerMove(e.clientX, e.clientY, rect, isOver);

    if (pointerDown && !dragged) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > 7) {
        dragged = true;
        controller.onDragStart();
        if (tauriWindow) {
          try {
            await tauriWindow.startDragging();
            const pos = await tauriWindow.outerPosition();
            const winMod = await import("@tauri-apps/api/window");
            const monitor = await winMod.currentMonitor();
            const sf = monitor?.scaleFactor ?? 1;
            winPosX = pos.x / sf;
            winPosY = pos.y / sf;
          } finally {
            pointerDown = false;
            controller.onDragEnd();
          }
        }
      }
    }
  });

  window.addEventListener("pointerup", () => {
    if (!pointerDown) return;
    pointerDown = false;
    if (!dragged) {
      controller.poke();
    } else {
      controller.onDragEnd();
    }
  });

  // Right-click menu
  stage.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const roamBtn = menu.querySelector<HTMLButtonElement>('[data-act="roam"]');
    if (roamBtn) {
      roamBtn.textContent = controller.roaming ? "暂停自主乱跑" : "恢复自主乱跑";
    }
    menu.style.left = `${Math.min(e.clientX, window.innerWidth - 164)}px`;
    menu.style.top = `${Math.min(e.clientY, window.innerHeight - 220)}px`;
    menu.classList.add("open");
  });

  window.addEventListener("click", (e) => {
    if (!menu.contains(e.target as Node)) {
      menu.classList.remove("open");
    }
  });

  menu.addEventListener("click", async (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
    if (!btn) return;
    const act = btn.dataset.act;
    menu.classList.remove("open");

    if (act === "punch") controller.setState("punch", 3.4);
    else if (act === "stretch") controller.setState("stretch", 2.8);
    else if (act === "tea") controller.setState("tea", 7.2);
    else if (act === "sleep") controller.setState("sleep", 10);
    else if (act === "flip") controller.flipFacing();
    else if (act === "roam") {
      controller.roaming = !controller.roaming;
    } else if (act === "hide" && tauriWindow) {
      await tauriWindow.hide();
    }
  });

  controller.start();
}

void bootstrap();
