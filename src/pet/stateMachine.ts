import { ChongyueRenderer, createDefaultPose, type Expression, type RigPose } from "./chongyueSvg";
import { PetPhysics } from "./physics";

export type PetState = "idle" | "walk" | "punch" | "tea" | "sleep" | "pet" | "drag" | "stretch";

export interface PetCallbacks {
  onMoveWindowDelta?: (dx: number, dy: number) => void;
  onStateChange?: (state: PetState) => void;
}

export class ChongyueController {
  private renderer: ChongyueRenderer;
  private physics = new PetPhysics();
  private pose: RigPose = createDefaultPose();
  private callbacks: PetCallbacks;

  private fxLayer: HTMLElement;

  public state: PetState = "idle";
  public autonomous = true;
  public roaming = true;
  public expressionOverride: Expression | null = null;

  private elapsed = 0;
  private stateTimer = 0;
  private nextActionIn = 5.5;
  private blinkTimer = 3.0;
  private blinkRemaining = 0;
  private sleepZTimer = 0;
  private petHeartTimer = 0;
  private teaSipTimer = 0;
  private kataBeat = 0;
  private idleMicroTimer = 2.8;
  private rafId: number | null = null;
  private lastFrameTime = 0;

  // Smooth gaze target
  private targetLookX = 0;
  private targetLookY = 0;

  // Pointer interaction state
  private petRubAccum = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;

  constructor(svgContainer: HTMLElement, fxLayer: HTMLElement, callbacks: PetCallbacks = {}) {
    this.renderer = new ChongyueRenderer(svgContainer);
    this.fxLayer = fxLayer;
    this.callbacks = callbacks;
  }

  public start(): void {
    this.lastFrameTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
      this.lastFrameTime = now;
      this.update(dt);
      this.renderer.render(this.pose);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setFacing(facing: 1 | -1): void {
    this.pose.facing = facing;
    this.physics.squish(0.5);
  }

  public flipFacing(): void {
    this.setFacing(this.pose.facing === 1 ? -1 : 1);
  }

  public setState(next: PetState, duration?: number): void {
    if (this.state === next && duration === undefined) return;
    this.state = next;
    this.stateTimer = 0;
    this.expressionOverride = null;

    // Reset default targets
    this.physics.offsetX.target = 0;
    this.physics.offsetY.target = 0;
    this.physics.scaleX.target = 1;
    this.physics.scaleY.target = 1;
    this.physics.bodyTilt.target = 0;
    this.physics.tailWagSpeed = 2.6;
    this.physics.tailWagAmp = 4.5;

    if (next === "idle") {
      this.nextActionIn = duration ?? 4 + Math.random() * 5;
      this.pose.showTea = false;
      this.pose.showSleep = false;
      this.idleMicroTimer = 2.2 + Math.random() * 2.5;
    } else if (next === "walk") {
      this.nextActionIn = duration ?? 3.0 + Math.random() * 2.8;
      this.pose.showTea = false;
      this.pose.showSleep = false;
      this.physics.tailWagSpeed = 7.5;
      this.physics.tailWagAmp = 9.0;
      if (Math.random() < 0.45) {
        this.pose.facing = this.pose.facing === 1 ? -1 : 1;
      }
    } else if (next === "punch") {
      this.nextActionIn = duration ?? 3.4;
      this.kataBeat = 0;
      this.pose.showTea = false;
      this.pose.showSleep = false;
      this.physics.tailWagSpeed = 9.5;
      this.physics.tailWagAmp = 8.0;
    } else if (next === "tea") {
      this.nextActionIn = duration ?? 7.2;
      this.teaSipTimer = 1.4;
      this.pose.showTea = true;
      this.pose.showSleep = false;
      this.physics.squish(0.55);
    } else if (next === "sleep") {
      this.nextActionIn = duration ?? 9.5;
      this.pose.showTea = false;
      this.pose.showSleep = true;
      this.sleepZTimer = 0.6;
      this.physics.tailWagSpeed = 1.1;
      this.physics.tailWagAmp = 1.6;
      this.physics.squish(0.65);
    } else if (next === "pet") {
      this.nextActionIn = duration ?? 2.6;
      this.petHeartTimer = 0.12;
      this.pose.showTea = false;
      this.pose.showSleep = false;
      this.physics.tailWagSpeed = 11.0;
      this.physics.tailWagAmp = 12.0;
    } else if (next === "stretch") {
      this.nextActionIn = duration ?? 2.8;
      this.pose.showTea = false;
      this.pose.showSleep = false;
      this.physics.tailWagSpeed = 8.0;
      this.physics.tailWagAmp = 11.0;
    } else if (next === "drag") {
      this.pose.showTea = false;
      this.pose.showSleep = false;
      this.physics.tailWagSpeed = 12.0;
      this.physics.tailWagAmp = 10.0;
      this.physics.squish(0.8);
    }

    this.callbacks.onStateChange?.(next);
  }

  public poke(): void {
    this.physics.squish(1.4);
    this.physics.hop(17);
    if (this.state === "sleep") {
      this.setState("idle", 4);
      return;
    }
    if (Math.random() < 0.34) {
      this.setState("punch", 3.4);
    }
  }

  public petHead(): void {
    this.setState("pet", 2.6);
    this.physics.squish(0.75);
    this.spawnFx("♥", "heart");
  }

  public handlePointerMove(clientX: number, clientY: number, rect: DOMRect, isOverBody: boolean): void {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const nx = Math.max(-1, Math.min(1, (clientX - cx) / (rect.width * 0.5)));
    const ny = Math.max(-1, Math.min(1, (clientY - cy) / (rect.height * 0.5)));
    this.targetLookX = nx * this.pose.facing;
    this.targetLookY = ny;

    if (isOverBody && this.state !== "drag" && this.state !== "punch") {
      const dist = Math.hypot(clientX - this.lastPointerX, clientY - this.lastPointerY);
      if (dist > 3 && dist < 80) {
        this.petRubAccum += dist;
        if (this.petRubAccum > 130) {
          this.petRubAccum = 0;
          this.petHead();
        }
      }
    }
    this.lastPointerX = clientX;
    this.lastPointerY = clientY;
  }

  public onDragStart(): void {
    this.setState("drag");
  }

  public onDragEnd(): void {
    if (this.state === "drag") {
      this.physics.offsetY.impulse(120);
      this.physics.squish(1.35);
      this.setState("idle", 4.5);
    }
  }

  public spawnFx(text: string, kind: "heart" | "zzz"): void {
    const el = document.createElement("span");
    el.className = `fx-pop fx-${kind}`;
    el.textContent = text;
    const jitterX = (Math.random() - 0.5) * 76;
    el.style.left = `calc(50% + ${jitterX.toFixed(0)}px)`;
    el.style.top = `${48 + (Math.random() - 0.5) * 18}px`;
    this.fxLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 1150);
  }

  /**
   * Arknights Chongyue S3 ("我无") inspired ink-black, molten-gold & vermilion-seal
   * calligraphy shockwave VFX — expands smoothly on strike beat and dissolves like ink.
   */
  public spawnArknightsStrikeVfx(variant: "slash" | "burst"): void {
    const wrap = document.createElement("div");
    wrap.className = `ak-strike ak-strike-${variant}`;
    // Position in front of whichever direction Chongyue is facing
    const dir = this.pose.facing; // 1 = left, -1 = right
    wrap.style.left = dir === 1 ? "22%" : "78%";
    wrap.style.top = variant === "burst" ? "54%" : "58%";
    wrap.style.setProperty("--ak-dir", String(dir));

    if (variant === "slash") {
      wrap.innerHTML = `
        <svg viewBox="0 0 120 120" width="120" height="120" xmlns="http://www.w3.org/2000/svg">
          <!-- Sweeping Chinese ink-black calligraphy arc -->
          <path d="M84 18 C36 28 18 68 48 104 C28 74 42 40 84 26 Z" fill="#18161d" opacity="0.88" />
          <!-- Molten gold inner qi crescent -->
          <path d="M80 24 C42 34 28 66 52 96 C38 70 48 44 80 32 Z" fill="#f5c256" opacity="0.95" />
          <!-- Vermilion seal accent streak -->
          <path d="M72 34 C46 44 38 66 54 88 C44 68 50 50 72 40 Z" fill="#d93829" opacity="0.85" />
          <!-- Fine ink splatter & gold sparks -->
          <circle cx="30" cy="40" r="3" fill="#18161d" opacity="0.8" />
          <circle cx="22" cy="64" r="2.2" fill="#f5c256" />
          <path d="M32 82 L36 86 L32 90 L28 86 Z" fill="#ffe28a" />
          <circle cx="58" cy="22" r="2" fill="#d93829" />
        </svg>
      `;
    } else {
      wrap.innerHTML = `
        <svg viewBox="0 0 140 140" width="140" height="140" xmlns="http://www.w3.org/2000/svg">
          <!-- Concentric ink-wash & molten-gold shockwave ring -->
          <circle cx="70" cy="70" r="46" fill="none" stroke="#18161d" stroke-width="5.5" stroke-dasharray="95 22 40 18" opacity="0.82" />
          <circle cx="70" cy="70" r="38" fill="none" stroke="#f5c256" stroke-width="3.2" stroke-dasharray="70 16 50 14" opacity="0.95" />
          <circle cx="70" cy="70" r="28" fill="none" stroke="#d93829" stroke-width="2" stroke-dasharray="32 18" opacity="0.85" />
          <!-- Radiating gold diamond motes -->
          <path d="M70 10 L74 17 L70 24 L66 17 Z" fill="#ffe28a" />
          <path d="M124 68 L117 72 L110 68 L117 64 Z" fill="#f5c256" />
          <path d="M28 96 L33 100 L28 104 L23 100 Z" fill="#d93829" />
          <circle cx="106" cy="34" r="2.6" fill="#18161d" opacity="0.8" />
          <circle cx="36" cy="34" r="2.2" fill="#ffe28a" />
        </svg>
      `;
    }

    this.fxLayer.appendChild(wrap);
    window.setTimeout(() => wrap.remove(), 580);
  }

  private update(dt: number): void {
    this.elapsed += dt;
    this.stateTimer += dt;
    this.pose.breathPhase += dt * (this.state === "sleep" ? 1.35 : 2.5);
    this.pose.steamPhase += dt;

    // Smooth eye gaze easing
    const gazeLerp = Math.min(1, dt * 8.5);
    this.pose.lookX += (this.targetLookX - this.pose.lookX) * gazeLerp;
    this.pose.lookY += (this.targetLookY - this.pose.lookY) * gazeLerp;

    // Blink scheduler
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      this.blinkRemaining = 0.14;
      this.blinkTimer = 2.4 + Math.random() * 3.8;
    }
    if (this.blinkRemaining > 0) {
      this.blinkRemaining -= dt;
    }

    // ==================== STATE ANIMATIONS ====================

    // 1. IDLE: subtle curious micro-life
    if (this.state === "idle") {
      this.idleMicroTimer -= dt;
      if (this.idleMicroTimer <= 0) {
        this.idleMicroTimer = 2.6 + Math.random() * 3.2;
        const r = Math.random();
        if (r < 0.45) {
          this.physics.squish(0.45);
        } else if (r < 0.75) {
          this.physics.bodyTilt.impulse((Math.random() > 0.5 ? 1 : -1) * 35);
          this.physics.tail.impulse(70);
        } else {
          this.physics.hop(10);
        }
      }
    }

    // 2. WALK: Cute bouncy plush toddle
    if (this.state === "walk") {
      this.pose.walkPhase += dt * 12.2;
      this.pose.walkAmp += (1 - this.pose.walkAmp) * Math.min(1, dt * 10);

      const hopBounce = Math.abs(Math.sin(this.pose.walkPhase)) * -7.5;
      const waddleRoll = Math.sin(this.pose.walkPhase) * 3.8;
      this.physics.offsetY.target = hopBounce;
      this.physics.bodyTilt.target = waddleRoll;

      const speedPxPerSec = 54;
      const dir = this.pose.facing === 1 ? -1 : 1;
      const vx = dir * speedPxPerSec;
      this.physics.applyHorizontalMotion(vx, this.pose.facing);
      if (this.roaming) {
        this.callbacks.onMoveWindowDelta?.(vx * dt, 0);
      }
    } else {
      this.pose.walkAmp *= Math.max(0, 1 - dt * 10);
      if (this.state !== "drag") {
        this.physics.applyHorizontalMotion(0, this.pose.facing);
      }
    }

    // 3. PUNCH (3-Beat Chongyue Martial Arts Kata with Arknights ink-gold strike VFX!)
    if (this.state === "punch") {
      if (this.stateTimer < 0.48) {
        // Beat 0: Stance charge (squish low & coil back)
        this.physics.scaleX.target = 1.13;
        this.physics.scaleY.target = 0.85;
        this.physics.offsetX.target = 9;
        this.physics.bodyTilt.target = 5;
      } else if (this.kataBeat === 0) {
        // Beat 1: Sharp forward dash strike + ink-gold brush slash
        this.kataBeat = 1;
        this.physics.scaleX.target = 1;
        this.physics.scaleY.target = 1;
        this.physics.offsetX.target = -14;
        this.physics.bodyTilt.target = -6;
        this.physics.lunge(1.1);
        this.spawnArknightsStrikeVfx("slash");
      } else if (this.stateTimer >= 1.22 && this.kataBeat === 1) {
        // Beat 2: Aerial hop + second ink-gold slash
        this.kataBeat = 2;
        this.physics.hop(25);
        this.physics.lunge(0.95);
        this.spawnArknightsStrikeVfx("slash");
      } else if (this.stateTimer >= 2.02 && this.kataBeat === 2) {
        // Beat 3: Shockwave burst finisher + calm settle
        this.kataBeat = 3;
        this.physics.hop(15);
        this.physics.squish(1.2);
        this.physics.offsetX.target = 0;
        this.physics.bodyTilt.target = 0;
        this.spawnArknightsStrikeVfx("burst");
      }
    }

    // 4. PET: Continuous cozy plush squish-wiggle + rising hearts
    if (this.state === "pet") {
      const wiggle = Math.sin(this.stateTimer * 10.5);
      this.physics.scaleX.target = 1.05 + wiggle * 0.045;
      this.physics.scaleY.target = 0.94 - wiggle * 0.045;
      this.physics.bodyTilt.target = Math.sin(this.stateTimer * 5.5) * 4.2;

      this.petHeartTimer -= dt;
      if (this.petHeartTimer <= 0) {
        this.petHeartTimer = 0.65;
        this.spawnFx("♥", "heart");
      }
    }

    // 5. TEA: Periodic cozy forward sip nod
    if (this.state === "tea") {
      this.teaSipTimer -= dt;
      if (this.teaSipTimer <= 0) {
        this.teaSipTimer = 2.6;
        this.physics.offsetX.impulse(-42);
        this.physics.bodyTilt.impulse(-38);
        this.physics.squish(0.45);
        this.physics.tail.impulse(65);
      }
    }

    // 6. SLEEP: Melted plush pancake loaf + rhythmic Zzz
    if (this.state === "sleep") {
      this.physics.scaleX.target = 1.07;
      this.physics.scaleY.target = 0.91;
      this.physics.bodyTilt.target = 0;
      this.sleepZTimer -= dt;
      if (this.sleepZTimer <= 0) {
        this.sleepZTimer = 1.65;
        this.spawnFx("Zzz", "zzz");
      }
    }

    // 7. STRETCH: Cat-dragon bow stretch + blissful snap-back hop
    if (this.state === "stretch") {
      if (this.stateTimer < 1.85) {
        this.physics.scaleX.target = 1.15;
        this.physics.scaleY.target = 0.85;
        this.physics.bodyTilt.target = -9;
        this.physics.offsetX.target = -6;
      } else {
        this.physics.scaleX.target = 1;
        this.physics.scaleY.target = 1;
        this.physics.bodyTilt.target = 0;
        this.physics.offsetX.target = 0;
        if (this.stateTimer < 1.92) {
          this.physics.hop(14);
        }
      }
    }

    // 8. DRAG: Frantic 4-paw dangling kick + pendulum swing
    if (this.state === "drag") {
      this.pose.kickPhase += dt * 23;
      this.pose.kickAmp += (1 - this.pose.kickAmp) * Math.min(1, dt * 12);
      this.physics.bodyTilt.target = Math.sin(this.elapsed * 7.8) * 8.5;
      this.physics.offsetY.target = -14;
      this.physics.scaleX.target = 0.93;
      this.physics.scaleY.target = 1.09;
      this.physics.tassel.target = -Math.sin(this.elapsed * 7.8) * 14;
      this.physics.ribbonFront.target = -Math.sin(this.elapsed * 7.8 - 0.4) * 18;
      this.physics.ribbonBack.target = -Math.sin(this.elapsed * 7.8 - 0.7) * 20;
    } else {
      this.pose.kickAmp *= Math.max(0, 1 - dt * 10);
    }

    // Blush easing
    const targetBlush = this.state === "pet" || this.state === "stretch" ? 0.92 : 0;
    this.pose.blushOpacity += (targetBlush - this.pose.blushOpacity) * Math.min(1, dt * 6);

    // Autonomous state transitions
    if (this.autonomous && this.state !== "drag" && this.stateTimer >= this.nextActionIn) {
      this.chooseNextAutonomousState();
    }

    // Resolve expression
    if (this.expressionOverride) {
      this.pose.expression = this.expressionOverride;
    } else if (this.state === "drag") {
      this.pose.expression = "surprised";
    } else if (this.state === "pet" || this.state === "stretch") {
      this.pose.expression = "happy";
    } else if (this.state === "punch") {
      this.pose.expression = this.kataBeat >= 3 ? "normal" : "fierce";
    } else if (this.state === "sleep") {
      this.pose.expression = "sleep";
    } else if (this.state === "tea") {
      this.pose.expression = this.blinkRemaining > 0 ? "blink" : "tea";
    } else {
      this.pose.expression = this.blinkRemaining > 0 ? "blink" : "normal";
    }

    // Step physics
    this.physics.step(dt, this.elapsed);

    this.pose.scaleX = this.physics.scaleX.value;
    this.pose.scaleY = this.physics.scaleY.value;
    this.pose.offsetX = this.physics.offsetX.value;
    this.pose.offsetY = this.physics.offsetY.value;
    this.pose.bodyTilt = this.physics.bodyTilt.value;
    this.pose.tasselAngle = this.physics.tassel.value;
    this.pose.tailAngle = this.physics.tail.value;
    this.pose.ribbonFrontAngle = this.physics.ribbonFront.value;
    this.pose.ribbonBackAngle = this.physics.ribbonBack.value;
  }

  private chooseNextAutonomousState(): void {
    if (this.state !== "idle") {
      this.setState("idle");
      return;
    }
    const r = Math.random();
    if (r < 0.30) {
      this.setState("walk");
    } else if (r < 0.50) {
      this.setState("punch");
    } else if (r < 0.66) {
      this.setState("stretch");
    } else if (r < 0.82) {
      this.setState("tea");
    } else {
      this.setState("sleep");
    }
  }
}
