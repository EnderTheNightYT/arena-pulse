import { describe, expect, it } from "vitest";
import { enemyMotion } from "./enemy-motion";

describe("movimiento procedural de enemigos", () => {
  it("al reposo sólo respira (±1 %) y no se despega del suelo", () => {
    for (let t = 0; t < 5; t += .25) { const m = enemyMotion(t, { tele: 0, hurt: 0 }); expect(Math.abs(m.scale - 1)).toBeLessThanOrEqual(.0101); expect(m.lift).toBe(0); }
  });
  it("antes de golpear crece y se agazapa cada vez más", () => {
    const a = enemyMotion(0, { tele: .5, teleMax: .6, hurt: 0 }), b = enemyMotion(0, { tele: .1, teleMax: .6, hurt: 0 });
    expect(b.scale).toBeGreaterThan(a.scale); expect(b.lift).toBeLessThan(a.lift);
  });
  it("al recibir daño se achica", () => {
    expect(enemyMotion(0, { tele: 0, hurt: .3 }).scale).toBeLessThan(.96);
  });
  it("nunca sale de un rango seguro, con datos raros", () => {
    const m = enemyMotion(1e6, { phase: NaN, tele: 99, teleMax: 0, hurt: 99, aware: true, stagger: 5 });
    expect(m.scale).toBeGreaterThanOrEqual(.8); expect(m.scale).toBeLessThanOrEqual(1.2); expect(Number.isFinite(m.lift)).toBe(true);
  });
});
