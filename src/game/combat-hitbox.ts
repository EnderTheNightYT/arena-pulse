import { segmentContact } from './ricochet';
import { playerHitbox } from './world-rules';

export interface Point3 { x: number; y: number; z: number }
/** Same crouch/stand volume in solo and PvP, tested over the entire travelled segment. */
export function sweptPlayerContact(from: Point3, to: Point3, body: Point3, low: boolean) {
  const box = playerHitbox(low);
  return segmentContact(from.x, from.y, from.z, to.x, to.y, to.z,
    body.x, body.y, body.z + box.height / 2, box.radius, box.height / 2 + 0.08);
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Golpe cuerpo a cuerpo con tamaño de cuerpo: `maxDist` es el alcance centro-a-centro y el cono
 * se amplía lo que mide la silueta del objetivo vista desde el atacante (un cuerpo de radio r a
 * distancia d ocupa asin(r/d) radianes). Así un blanco grande o pegado no se escapa por un
 * ángulo por el que el sprite todavía se ve dentro del arco, y uno pequeño no recibe golpes de más.
 */
export function meleeCone(dx: number, dy: number, facing: number, maxDist: number, cone: number, targetRadius = 0) {
  const d = Math.hypot(dx, dy);
  if (d > maxDist) return false;
  if (d < 1e-4) return true;
  const off = Math.abs(wrapAngle(Math.atan2(dy, dx) - facing));
  const sub = targetRadius > 0 ? (d > targetRadius ? Math.asin(Math.min(1, targetRadius / d)) : Math.PI / 2) : 0;
  return off <= cone + sub;
}

/** Margen (m) que se perdona al golpear a otro jugador por el retraso de red (≈ 100 ms de carrera). */
export const PVP_LAG_SLACK = 0.1;

/**
 * Alcance centro-a-centro de un golpe de jugador a jugador: arma + radio real del cuerpo del objetivo
 * (de pie 0.40, agachado 0.24 — mismos volúmenes que los disparos) + margen de latencia.
 */
export function pvpMeleeReach(weaponRange: number, low: boolean) {
  return weaponRange + playerHitbox(low).radius + PVP_LAG_SLACK;
}

/**
 * ¿El golpe a la altura `swingZ` alcanza el volumen vertical del objetivo (pies `targetZ`)?
 * Un cuerpo agachado mide 0.34: se le puede golpear de pie, pero no desde un piso más arriba.
 */
export function swingReachesBody(swingZ: number, targetZ: number, low: boolean, pad = 0.45) {
  const box = playerHitbox(low);
  return swingZ >= targetZ - pad && swingZ <= targetZ + box.height + pad;
}

/** Alcance de un golpe enemigo ajustado a su silueta: los grandes llegan un poco más, los pequeños un poco menos. */
export function enemyStrikeReach(baseReach: number, enemyRadius: number) {
  return baseReach + (enemyRadius - 0.28);
}
