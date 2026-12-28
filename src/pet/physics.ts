/**
 * Damped spring oscillator for mochi-like squash/stretch & pendulum accessories.
 */
export class Spring {
  public value: number;
  public velocity = 0;
  public target: number;
  private stiffness: number;
  private damping: number;

  constructor(initial: number, stiffness = 180, damping = 14) {
    this.value = initial;
    this.target = initial;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  public impulse(deltaV: number): void {
    this.velocity += deltaV;
  }

  public step(dt: number): number {
    const clampedDt = Math.min(dt, 0.05);
    const force = (this.target - this.value) * this.stiffness;
    const damp = -this.velocity * this.damping;
    this.velocity += (force + damp) * clampedDt;
    this.value += this.velocity * clampedDt;
    return this.value;
  }
}

export class PetPhysics {
  public scaleX = new Spring(1, 210, 12.5);
  public scaleY = new Spring(1, 210, 12.5);
  public bodyTilt = new Spring(0, 145, 11);
  public offsetX = new Spring(0, 180, 13);
  public offsetY = new Spring(0, 175, 13.5);

  // Pendulum springs for the iconic accessories
  public tassel = new Spring(0, 95, 6.2);
  public tail = new Spring(0, 92, 7.2);
  public ribbonFront = new Spring(0, 75, 5.2);
  public ribbonBack = new Spring(0, 68, 4.8);

  // Dynamic ambient tail wag controls
  public tailWagSpeed = 2.6;
  public tailWagAmp = 4.5;

  /** Trigger a cute mochi squish bounce */
  public squish(strength = 1): void {
    this.scaleX.impulse(1.85 * strength);
    this.scaleY.impulse(-2.05 * strength);
    this.tassel.impulse(48 * strength);
    this.tail.impulse(-30 * strength);
    this.ribbonFront.impulse(40 * strength);
    this.ribbonBack.impulse(54 * strength);
  }

  /** Trigger a bouncy hop impulse */
  public hop(height = 24): void {
    this.offsetY.impulse(-height * 9.8);
    this.scaleX.impulse(-1.25);
    this.scaleY.impulse(1.65);
    this.tassel.impulse(-75);
    this.ribbonFront.impulse(68);
    this.ribbonBack.impulse(84);
  }

  /** Trigger a sharp martial-arts forward lunge impulse */
  public lunge(force = 1): void {
    this.offsetX.impulse(-260 * force);
    this.bodyTilt.impulse(-120 * force);
    this.scaleX.impulse(1.7 * force);
    this.scaleY.impulse(-1.2 * force);
    // Dramatic backward whip on dangling tassel & ribbons!
    this.tassel.impulse(-155 * force);
    this.ribbonFront.impulse(-145 * force);
    this.ribbonBack.impulse(-175 * force);
    this.tail.impulse(-90 * force);
  }

  /** Apply horizontal acceleration sway to dangling accessories */
  public applyHorizontalMotion(vx: number, facing: 1 | -1): void {
    const localVx = vx * facing;
    this.tassel.target = Math.max(-28, Math.min(28, localVx * 0.12));
    this.ribbonFront.target = Math.max(-32, Math.min(32, localVx * 0.16));
    this.ribbonBack.target = Math.max(-36, Math.min(36, localVx * 0.2));
  }

  public step(dt: number, elapsed: number): void {
    const breeze = Math.sin(elapsed * 2.1) * 3.2;
    const breeze2 = Math.sin(elapsed * 1.7 + 0.8) * 4.2;

    this.scaleX.step(dt);
    this.scaleY.step(dt);
    this.bodyTilt.step(dt);
    this.offsetX.step(dt);
    this.offsetY.step(dt);

    const prevTasselTarget = this.tassel.target;
    const prevTailTarget = this.tail.target;
    const prevRFTarget = this.ribbonFront.target;
    const prevRBTarget = this.ribbonBack.target;

    this.tassel.target = prevTasselTarget + breeze * 0.5;
    this.tail.target = prevTailTarget + Math.sin(elapsed * this.tailWagSpeed) * this.tailWagAmp;
    this.ribbonFront.target = prevRFTarget + breeze;
    this.ribbonBack.target = prevRBTarget + breeze2;

    this.tassel.step(dt);
    this.tail.step(dt);
    this.ribbonFront.step(dt);
    this.ribbonBack.step(dt);

    this.tassel.target = prevTasselTarget;
    this.tail.target = prevTailTarget;
    this.ribbonFront.target = prevRFTarget;
    this.ribbonBack.target = prevRBTarget;
  }
}
