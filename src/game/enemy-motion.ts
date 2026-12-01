/**
 * Movimiento procedural de los enemigos (sólo presentación; nunca cambia colisiones ni daño).
 * Da peso a lo que ya dibujan los fotogramas: respiración al reposo, paso al avanzar,
 * anticipación visible antes de golpear (se agazapa y crece justo antes del ataque) y
 * retroceso/temblor al recibir daño.
 */
export interface EnemyMotionInput { phase?: number; tele: number; teleMax?: number | undefined; hurt: number; aware?: boolean | undefined; stagger?: number; state?: number }
export interface EnemyMotion { lift: number; scale: number }

const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

export function enemyMotion(time: number, e: EnemyMotionInput): EnemyMotion {
  const ph = Number.isFinite(e.phase) ? (e.phase as number) : 0;
  let lift = 0, scale = 1;
  // Respiración lenta (±1 %) y, si está alerta, paso con pequeño rebote.
  scale += Math.sin(time * 2 + ph) * .01;
  if (e.aware) lift += Math.abs(Math.sin(time * 7 + ph)) * .035;
  // Anticipación del golpe: se agazapa y se agranda hasta soltarlo (progreso 0 → 1 mientras `tele` baja).
  if (e.tele > 0) {
    const max = Math.max(.05, e.teleMax ?? .6), p = clamp01(1 - e.tele / max), k = p * p;
    scale += .09 * k; lift -= .05 * k;
  }
  // Golpe recibido: se achica un instante y vibra.
  if (e.hurt > 0) { const k = clamp01(e.hurt * 4); scale -= .06 * k; lift += Math.sin(time * 70 + ph) * .02 * k; }
  // Postura rota: cabeceo vertical lento.
  if ((e.stagger ?? 0) > 0) lift += Math.sin(time * 11 + ph) * .02;
  return { lift, scale: Math.max(.8, Math.min(1.2, scale)) };
}
