# Multijugador

El servidor de salas es `cloudflare-server/` (Durable Objects). El cliente usa por defecto
`https://ars-anima-rooms.nightbhgs10.workers.dev` (cámbialo en el menú Expedición o con `VITE_MP_SERVER_URL`).

## Publicar / actualizar el servidor (obligatorio para que apliquen los cambios de ping)
```sh
cd cloudflare-server
npm i
npx wrangler login
npx wrangler secret put MP_SERVER_SECRET   # el mismo valor que usa la app para validar resultados
npx wrangler deploy
```
Comprueba: abrir `https://TU-WORKER/health` debe responder `{"ok":true,"kind":"cf",…}`.

## Cambios de latencia incluidos
- Simulación 20 → 30 Hz y posiciones a 30 Hz (antes 10 Hz). Instantáneas de cambios ~15 Hz (antes 10).
- Entradas del jugador 15 → 20 Hz y **envío inmediato** al pulsar una acción (golpe, salto, dash).
- Interpolación 85 → 75 ms (antes se extrapolaba casi siempre al llegar paquetes cada 100 ms).
- Entrada a sala: comprobación del servidor y token en paralelo; reconexión cada 0,8 s.
- La sala se crea en la región del creador (`locationHint`).

## Sin Internet
El multijugador necesita red; si no hay, el juego lo avisa y la **campaña individual** sigue funcionando offline.
