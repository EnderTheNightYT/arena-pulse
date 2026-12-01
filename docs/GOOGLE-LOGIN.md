# Inicio de sesión con Google

## Cómo está resuelto (código)
| Dónde se juega | Mecanismo |
|---|---|
| Sitio publicado (`*.lovable.app`) | Intermediario de la nube (como antes). |
| Dominio propio, localhost, PWA instalada | `supabase.auth.signInWithOAuth({ provider: "google" })` directo. |
| **APK (Android)** | Se abre el navegador del sistema; Google vuelve a la app con `com.arsanima.ilinconnu://auth#…` y la sesión se abre sola. |
| **.exe (Windows)** | Se abre `…/?vincular=1` en el navegador; tras iniciar sesión aparece un **código de vinculación** que se pega en el juego. |

Google **no permite** iniciar sesión dentro de una vista web embebida, por eso en nativo se usa el navegador.
Código: `src/game/native-auth.ts` y `signInGoogle()` en `src/game/cloud.ts`.

## Lo que tienes que configurar tú (no se puede hacer desde el código)
1. **Google Cloud Console** → APIs y servicios → Credenciales → *ID de cliente OAuth* (tipo «Aplicación web»).
   - URI de redirección autorizado: `https://c--84bbe434-cd21-4a5f-a958-8b1ee1a98f61-prod.lovable.cloud/auth/v1/callback`
     (es la URL de tu backend + `/auth/v1/callback`; cópiala exacta desde el panel de autenticación de tu proyecto).
2. En el panel de **Autenticación → Proveedores → Google** de tu backend, pega el *Client ID* y *Client Secret*.
3. En **Autenticación → URL de redirección permitidas** añade:
   - `com.arsanima.ilinconnu://auth`  (APK)
   - tu dirección web (`https://a-a-i-i-proyect-beta.lovable.app` y, si usas otra, esa también).
4. Si la aplicación de Google está en modo «Pruebas», añade tu correo como usuario de prueba o publícala.

## Comprobación rápida
- Web: botón «Google» → vuelve al juego con tu nombre y el indicador de nube en verde.
- APK: botón «Google» → se abre Chrome → al aceptar vuelve a la app ya con sesión.
- EXE: botón «Google» → navegador → copia el código → pégalo en la ventana del juego.
No pude probar estos retornos en un dispositivo real: confírmalo en tu teléfono y PC.
