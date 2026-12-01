/**
 * Inicio de sesión con Google fuera del dominio publicado (APK de Android y .exe de Windows).
 *
 * Google no permite iniciar sesión dentro de una vista web embebida, así que en nativo se abre el
 * navegador del sistema:
 *  - Android: el navegador vuelve a la app con el enlace  com.arsanima.ilinconnu://auth#access_token=…
 *    (se registra como esquema de la app al compilar, ver .github/workflows/build-apk.yml).
 *  - Windows: se abre el sitio publicado con ?vincular=1, que muestra un CÓDIGO DE VINCULACIÓN para
 *    pegarlo en el juego (no requiere registrar esquemas en el sistema).
 */
import { supabase } from "@/integrations/supabase/client";

export const NATIVE_SCHEME = "com.arsanima.ilinconnu";
export const NATIVE_REDIRECT = `${NATIVE_SCHEME}://auth`;
/** Sitio publicado que hace de pasarela de inicio de sesión para el .exe. */
export const PUBLISHED_SITE = ((import.meta.env["VITE_PUBLIC_SITE"] as string | undefined) || "https://a-a-i-i-proyect-beta.lovable.app").replace(/\/$/, "");

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const cap = (): Any => (typeof window === "undefined" ? undefined : (window as Any).Capacitor);
const tauri = (): Any => (typeof window === "undefined" ? undefined : (window as Any).__TAURI_INTERNALS__);
export const isAndroidApp = () => !!cap()?.isNativePlatform?.() || (!!cap() && /android/i.test(navigator.userAgent));
export const isDesktopApp = () => !!tauri();

/** Lee el enlace de retorno (hash o query) y abre la sesión en Supabase. Devuelve "" si salió bien. */
export async function handleAuthUrl(url: string): Promise<string> {
  let params: URLSearchParams;
  try { const u = new URL(url); params = new URLSearchParams(u.hash.replace(/^#/, "") || u.search); } catch { return "Enlace de inicio de sesión no válido."; }
  const err = params.get("error_description") || params.get("error"); if (err) return err;
  const at = params.get("access_token"), rt = params.get("refresh_token");
  if (at && rt) { const { error } = await supabase.auth.setSession({ access_token: at, refresh_token: rt }); return error?.message ?? ""; }
  const code = params.get("code");
  if (code) { const { error } = await supabase.auth.exchangeCodeForSession(code); return error?.message ?? ""; }
  return "La respuesta de Google no trajo credenciales.";
}

let wired = false;
/** Escucha el retorno del navegador en Android. Llamar una vez al arrancar. */
export function wireNativeAuth() {
  if (wired || typeof window === "undefined") return; wired = true;
  const C = cap(); if (!C?.registerPlugin) return;
  try {
    const App = C.registerPlugin("App"), Browser = C.registerPlugin("Browser");
    void App.addListener("appUrlOpen", (e: { url?: string }) => {
      if (!e?.url || !e.url.startsWith(`${NATIVE_SCHEME}://`)) return;
      void handleAuthUrl(e.url).finally(() => { try { void Browser.close(); } catch { /* ya cerrado */ } });
    });
  } catch { /* sin plugin App: queda el código de vinculación */ }
}

async function openExternal(url: string): Promise<boolean> {
  const C = cap();
  if (C?.registerPlugin) { try { await C.registerPlugin("Browser").open({ url }); return true; } catch { /* siguiente vía */ } }
  const t = tauri();
  if (t?.invoke) { try { await t.invoke("plugin:opener|open_url", { url }); return true; } catch { /* siguiente vía */ } }
  return false;
}

/** Ventana simple (sin dependencias) para pegar el código. */
function askCode(): Promise<string | null> {
  return new Promise((resolve) => {
    const back = document.createElement("div");
    back.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(8,3,6,.86);display:flex;align-items:center;justify-content:center;padding:16px;font-family:VT323,monospace";
    back.innerHTML = `<div style="max-width:440px;width:100%;background:#1a0d14;border:1px solid #c9a24b;padding:16px;color:#f3e6c8;font-size:18px;line-height:1.25">
      <b style="color:#c9a24b">Vincular cuenta de Google</b>
      <p style="margin:8px 0">1. En el navegador que se abrió, inicia sesión con Google.<br>2. Copia el código que aparece.<br>3. Pégalo aquí.</p>
      <input id="aa-code" autocomplete="off" spellcheck="false" placeholder="Pega el código" style="width:100%;box-sizing:border-box;padding:8px;background:#0b0508;border:1px solid #6d5a2a;color:#fff;font:inherit">
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button id="aa-no" style="padding:6px 12px;background:#0b0508;border:1px solid #6d5a2a;color:#f3e6c8;font:inherit">Cancelar</button><button id="aa-ok" style="padding:6px 12px;background:#7a1226;border:1px solid #c9a24b;color:#fff;font:inherit">Vincular</button></div></div>`;
    document.body.appendChild(back);
    const input = back.querySelector<HTMLInputElement>("#aa-code")!; input.focus();
    const done = (v: string | null) => { back.remove(); resolve(v); };
    back.querySelector("#aa-ok")!.addEventListener("click", () => done(input.value.trim() || null));
    back.querySelector("#aa-no")!.addEventListener("click", () => done(null));
  });
}

/** Canjea un código de vinculación (token de actualización de la sesión web). */
export async function redeemLinkCode(code: string): Promise<string> {
  const { error } = await supabase.auth.refreshSession({ refresh_token: code.trim() });
  return error ? "Código no válido o vencido. Vuelve a generarlo en el navegador." : "";
}

/** Inicio de sesión con Google dentro de la app nativa. Devuelve un mensaje de error o "". */
export async function nativeGoogleSignIn(): Promise<string> {
  wireNativeAuth();
  if (isAndroidApp()) {
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: NATIVE_REDIRECT, skipBrowserRedirect: true } });
    if (error || !data?.url) return error?.message ?? "No se pudo iniciar Google.";
    if (await openExternal(data.url)) return "";
    // Sin navegador integrado: mismo camino que en Windows.
  }
  if (!(await openExternal(`${PUBLISHED_SITE}/?vincular=1`))) return `Abre ${PUBLISHED_SITE}/?vincular=1 en tu navegador, inicia sesión y vuelve con el código.`;
  const code = await askCode(); if (!code) return "";
  return await redeemLinkCode(code);
}

/** En el sitio web: tras iniciar sesión con ?vincular=1, muestra el código para pegarlo en la app. */
export async function showLinkCodeIfRequested() {
  if (typeof window === "undefined" || !new URLSearchParams(location.search).has("vincular")) return;
  const { data } = await supabase.auth.getSession(); const rt = data.session?.refresh_token; if (!rt) return;
  const back = document.createElement("div");
  back.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(8,3,6,.92);display:flex;align-items:center;justify-content:center;padding:16px;font-family:VT323,monospace";
  back.innerHTML = `<div style="max-width:520px;width:100%;background:#1a0d14;border:1px solid #c9a24b;padding:16px;color:#f3e6c8;font-size:18px;line-height:1.25">
    <b style="color:#c9a24b">Código de vinculación</b>
    <p style="margin:8px 0">Cópialo y pégalo en Ars Anima. Es personal: no lo compartas con nadie.</p>
    <textarea readonly id="aa-link" rows="4" style="width:100%;box-sizing:border-box;padding:8px;background:#0b0508;border:1px solid #6d5a2a;color:#fff;font:14px monospace;word-break:break-all"></textarea>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button id="aa-copy" style="padding:6px 12px;background:#7a1226;border:1px solid #c9a24b;color:#fff;font:inherit">Copiar</button><button id="aa-close" style="padding:6px 12px;background:#0b0508;border:1px solid #6d5a2a;color:#f3e6c8;font:inherit">Cerrar</button></div></div>`;
  document.body.appendChild(back);
  const ta = back.querySelector<HTMLTextAreaElement>("#aa-link")!; ta.value = rt;
  back.querySelector("#aa-copy")!.addEventListener("click", () => { ta.select(); void navigator.clipboard?.writeText(rt).catch(() => document.execCommand("copy")); });
  back.querySelector("#aa-close")!.addEventListener("click", () => back.remove());
}
