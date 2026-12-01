# Cambios de esta versión
- **Táctil**: botones 34 px (antes 40–52), separación 14 px, panel «⋯» con 12 acciones secundarias que se cierra solo, escala A−/A+.
- **HUD**: modo compacto por defecto (F3 / botón HUD alterna), textos más grandes y con contorno, avisos centrales separados.
- **Hitboxes**: PvP cuerpo a cuerpo con radio/altura reales (de pie / agachado), sin atravesar paredes y con perdón de latencia de 0,1 m;
  golpes enemigos medidos con su silueta; mismas reglas que los disparos. Pruebas en `combat-hitbox.test.ts`.
- **Animación**: dash estirado, retroceso al recibir daño, tambaleo con postura rota; enemigos respiran, se agazapan antes de golpear y retroceden al ser golpeados.
- **Red**: ver `docs/MULTIJUGADOR.md`.
- **Google**: ver `docs/GOOGLE-LOGIN.md`.
- **Sin conexión**: service worker + manifest (navegador instalable); .exe/.apk empaquetan todos los recursos.
- **Sin marcas**: metadatos «Lovable» y textos «Lovable AI» eliminados.
