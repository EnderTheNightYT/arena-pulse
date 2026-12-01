# Cómo obtener el .exe (Windows) y el .apk (Android)

Las dos compilaciones se hacen en GitHub Actions (gratis). No hace falta instalar nada en tu PC.

1. Sube este proyecto a tu repositorio de GitHub (rama `main`).
2. Entra en **Actions** → elige **Compilar ejecutable de Windows** o **Compilar APK Android** → **Run workflow**.
   El campo «site» ya trae `https://a-a-i-i-proyect-beta.lovable.app` (de ahí se descargan las imágenes y el audio
   para que el juego funcione **sin Internet** dentro del paquete). Cambia la URL si publicas en otro sitio.
3. Al terminar (10–25 min), abre la ejecución y descarga el artefacto:
   - `ars-anima-windows` → `Ars Anima_1.0.0_x64-setup.exe` (instalador) y `ars-anima.exe` (portátil).
   - `ars-anima-android` → `ars-anima-release.apk` (firmado, recomendado) y `app-debug.apk` (respaldo).
4. Alternativa con etiqueta: `git tag v1.0.1 && git push --tags` compila ambos y adjunta los archivos a una *Release*.

## Firma del APK
- Sin configurar nada, el APK `release` se firma con una clave generada en esa ejecución: sirve para instalar, pero
  **cada compilación usa otra clave**, así que para actualizar hay que desinstalar la anterior.
- Para actualizaciones normales (y Play Store), crea una clave una vez y guárdala en *Settings → Secrets → Actions*:
  `ANDROID_KEYSTORE_B64` (archivo .jks en base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`.
  (Usa la misma contraseña para el almacén y la clave, o ajusta el paso de firma.)

## Instalar el APK
Android → permitir «instalar apps desconocidas» para el navegador/archivos desde el que lo abras.

## Qué funciona sin Internet
Campaña individual completa, guardado local, forja, crafteo, mapa, diario. Quedan fuera (requieren red):
multijugador, cuenta de Google / nube / rankings, misiones por IA (se usa el generador local).
