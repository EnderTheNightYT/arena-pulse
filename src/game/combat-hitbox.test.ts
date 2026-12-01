import { describe, expect, it } from "vitest";
import { meleeCone, pvpMeleeReach, swingReachesBody, enemyStrikeReach, PVP_LAG_SLACK } from "./combat-hitbox";
import { playerHitbox } from "./world-rules";

describe("golpes con tamaño de cuerpo", () => {
  it("un blanco ancho y cercano entra en el arco aunque su centro quede apenas fuera del cono", () => {
    // Centro a 0.9 rad del frente: sin tamaño falla (cono 0.75); con radio 0.4 a 1.5 m ocupa ~0.27 rad.
    const d = 1.5, a = 0.9;
    expect(meleeCone(Math.cos(a) * d, Math.sin(a) * d, 0, 2, 0.75, 0)).toBe(false);
    expect(meleeCone(Math.cos(a) * d, Math.sin(a) * d, 0, 2, 0.75, 0.4)).toBe(true);
  });
  it("no golpea más allá del alcance ni de espaldas", () => {
    expect(meleeCone(3, 0, 0, 2, 0.75, 0.4)).toBe(false);
    expect(meleeCone(-1, 0, 0, 2, 0.75, 0.4)).toBe(false);
  });
  it("agachado se golpea con menos alcance que de pie, y siempre con perdón de latencia", () => {
    expect(pvpMeleeReach(1.6, true)).toBeLessThan(pvpMeleeReach(1.6, false));
    expect(pvpMeleeReach(1.6, true)).toBeCloseTo(1.6 + playerHitbox(true).radius + PVP_LAG_SLACK);
  });
  it("la altura del golpe debe tocar el volumen del cuerpo", () => {
    expect(swingReachesBody(0.5, 0, false)).toBe(true);
    expect(swingReachesBody(0.5, 0, true)).toBe(true);
    expect(swingReachesBody(0.5, 2, false)).toBe(false);
    expect(swingReachesBody(2.0, 0, true)).toBe(false);
  });
  it("los enemigos grandes llegan un poco más y los pequeños un poco menos", () => {
    expect(enemyStrikeReach(1.8, 0.4)).toBeGreaterThan(1.8);
    expect(enemyStrikeReach(1.8, 0.22)).toBeLessThan(1.8);
    expect(enemyStrikeReach(1.8, 0.28)).toBeCloseTo(1.8);
  });
});
