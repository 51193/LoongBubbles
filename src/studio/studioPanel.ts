import type { Expression } from "../pet/chongyueSvg";
import type { ChongyueController, PetState } from "../pet/stateMachine";

export function mountStudioPanel(
  root: HTMLElement,
  controller: ChongyueController,
  onScaleChange: (scale: number) => void
): HTMLElement {
  const panel = document.createElement("aside");
  panel.className = "studio-panel";
  panel.innerHTML = `
    <div class="studio-header">
      <div>
        <div class="studio-title">重岳龙泡泡 · 视觉打磨台</div>
        <div class="studio-sub">朝陇山 重岳VER. 官方造型矢量原型</div>
      </div>
      <span class="studio-badge" id="studio-state-badge">idle</span>
    </div>

    <div class="studio-section">
      <div class="studio-label">动作状态</div>
      <div class="studio-grid" data-group="state">
        <button data-state="idle">待机</button>
        <button data-state="walk">蹦跳散步</button>
        <button data-state="punch">三连打拳</button>
        <button data-state="stretch">伸懒腰</button>
        <button data-state="tea">品炎国茶</button>
        <button data-state="sleep">融化打盹</button>
        <button data-state="pet">摸头贴贴</button>
        <button data-state="drag">拎起乱蹬</button>
        <button id="btn-flip" style="grid-column: span 2;">左右翻转</button>
      </div>
    </div>

    <div class="studio-section">
      <div class="studio-label">表情微调预览</div>
      <div class="studio-grid" data-group="expr">
        <button data-expr="auto">自动</button>
        <button data-expr="normal">官方呆萌</button>
        <button data-expr="happy">开心眯眼</button>
        <button data-expr="fierce">宗师凌厉</button>
        <button data-expr="surprised">惊讶 O_O</button>
        <button data-expr="sleep">闭眼小憩</button>
      </div>
    </div>

    <div class="studio-section">
      <div class="studio-label">缩放与背景对比</div>
      <div class="studio-row">
        <input id="studio-scale" type="range" min="0.6" max="1.6" step="0.05" value="1" />
        <span id="studio-scale-val">100%</span>
      </div>
      <div class="studio-row bg-swatches">
        <button data-bg="checker">透明棋盘</button>
        <button data-bg="light">浅色桌面</button>
        <button data-bg="dark">深色桌面</button>
        <button data-bg="cyan">官图青蓝</button>
      </div>
    </div>

    <div class="studio-section studio-toggles">
      <label><input type="checkbox" id="chk-auto" checked /> 自主行为 AI</label>
      <button id="btn-poke" class="accent-btn">戳一戳 / 捏一捏</button>
    </div>
  `;

  root.appendChild(panel);

  const badge = panel.querySelector("#studio-state-badge") as HTMLElement;
  const scaleInput = panel.querySelector("#studio-scale") as HTMLInputElement;
  const scaleVal = panel.querySelector("#studio-scale-val") as HTMLElement;
  const autoChk = panel.querySelector("#chk-auto") as HTMLInputElement;

  panel.querySelectorAll<HTMLButtonElement>("[data-state]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const st = btn.dataset.state as PetState;
      controller.setState(st, st === "idle" ? 6 : 8);
    });
  });

  panel.querySelector("#btn-flip")?.addEventListener("click", () => {
    controller.flipFacing();
  });

  panel.querySelector("#btn-poke")?.addEventListener("click", () => {
    controller.poke();
  });

  panel.querySelectorAll<HTMLButtonElement>("[data-expr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ex = btn.dataset.expr!;
      controller.expressionOverride = ex === "auto" ? null : (ex as Expression);
    });
  });

  scaleInput.addEventListener("input", () => {
    const val = parseFloat(scaleInput.value);
    scaleVal.textContent = `${Math.round(val * 100)}%`;
    onScaleChange(val);
  });

  autoChk.addEventListener("change", () => {
    controller.autonomous = autoChk.checked;
  });

  panel.querySelectorAll<HTMLButtonElement>("[data-bg]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.body.dataset.studioBg = btn.dataset.bg || "checker";
    });
  });

  // Expose state badge updater
  (panel as HTMLElement & { updateState?: (s: PetState) => void }).updateState = (s: PetState) => {
    badge.textContent = s;
  };

  return panel;
}
