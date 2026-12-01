/**
 * Modo sin conexión en navegador: registra un service worker que guarda el juego y sus recursos
 * la primera vez que se abre con Internet. Después la campaña individual se abre sin red.
 * En .exe / .apk no hace falta: todos los recursos ya viajan dentro del paquete.
 */
export const isNative = () =>
  typeof window !== "undefined" &&
  (!!(window as unknown as { Capacitor?: unknown }).Capacitor || "__TAURI__" in window || "__TAURI_INTERNALS__" in window || location.protocol === "tauri:" || location.hostname === "tauri.localhost");

export function registerOffline() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || isNative()) return;
  const host = location.hostname;
  // En desarrollo y en vistas previas de edición no se registra, para no servir copias viejas.
  if (import.meta.env.DEV || host === "localhost" && location.port !== "4173" || host.includes("id-preview--")) return;
  window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => { /* sin SW: el juego sigue funcionando en línea */ }); });
}

/** ¿Hay Internet ahora mismo? (el multijugador y la nube lo necesitan; la campaña individual no). */
export const isOnline = () => typeof navigator === "undefined" || navigator.onLine !== false;

/** Suscripción a cambios de conexión para avisar en el menú. */
export function watchOnline(fn: (online: boolean) => void) {
  const on = () => fn(true), off = () => fn(false);
  window.addEventListener("online", on); window.addEventListener("offline", off);
  return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
}
