# Dashboard Sprint MKT · Fundeen

Dashboard web independiente para seguir el sprint de Marketing (issues del equipo **FUN** en Linear con la etiqueta **MKT**), pensado para que cualquier persona del equipo lo abra desde el navegador sin necesitar cuenta de Linear.

El frontend nunca habla directamente con la API de Linear: todas las peticiones pasan por un endpoint propio (`/api/sprint-data`) que usa la `LINEAR_API_KEY` guardada como variable de entorno del servidor.

## Cómo funciona

- El ciclo activo del equipo FUN se detecta dinámicamente (no hay UUIDs hardcodeados): se consulta `isActive` y, como respaldo, se comprueba `startsAt <= ahora <= endsAt`.
- Se piden las issues de ese ciclo con la etiqueta `MKT`, junto con sus comentarios.
- La respuesta se cachea en memoria del servidor durante 60 segundos para evitar exceso de llamadas a Linear si varias personas recargan a la vez.
- El frontend refresca automáticamente cada 5 minutos (en segundo plano) y también permite refrescar manualmente.

## Estructura del proyecto

```
/
├── src/                     # Frontend (React + Vite + Tailwind)
├── server/
│   ├── linear-client.js     # Lógica compartida de acceso a la API de Linear
│   └── express-server.js    # Servidor standalone (Docker / Dockploy)
├── netlify/functions/
│   └── sprint-data.js       # Wrapper de linear-client.js para Netlify Functions
├── netlify.toml
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## Configurar `LINEAR_API_KEY`

1. En Linear: **Settings → Security & access → Personal API keys** → crear una nueva key.
2. Copia el valor (empieza por `lin_api_...`).
3. Úsala según el entorno (ver secciones de despliegue más abajo). En local, cópiala en un archivo `.env` a partir de `.env.example`:

   ```
   LINEAR_API_KEY=lin_api_xxxxxxxxxxxxxxxxxxxxxxxx
   ```

El archivo `.env` está excluido del repositorio vía `.gitignore` — nunca lo subas a git.

## Desarrollo local

```bash
npm install
npm run dev
```

Esto levanta a la vez el servidor Vite (frontend, puerto 5173) y el servidor Express (`/api/sprint-data`, puerto 3000 por defecto). Vite tiene un proxy configurado para reenviar `/api/*` al servidor Express, así que basta con abrir `http://localhost:5173`.

## Despliegue en Netlify

1. Conecta el repositorio en Netlify.
2. Build command: `npm run build` · Publish directory: `dist` (ya está en `netlify.toml`).
3. En **Site settings → Environment variables**, añade `LINEAR_API_KEY` con tu Personal API Key de Linear.
4. Netlify construirá el frontend y desplegará `netlify/functions/sprint-data.js` como función serverless. El redirect `/api/* → /.netlify/functions/:splat` ya está configurado en `netlify.toml`.
5. (Opcional) Prueba en local con `netlify dev` si tienes la Netlify CLI instalada.

## Despliegue en Dockploy (Docker)

1. El `Dockerfile` es multi-stage: compila el frontend con Vite y sirve tanto los estáticos como el endpoint `/api/sprint-data` desde un único contenedor `node:20-alpine`.
2. En Dockploy, crea la aplicación apuntando a este repositorio y configura la variable de entorno `LINEAR_API_KEY` (y opcionalmente `PORT`, por defecto `3000`) en la sección de variables de entorno del servicio.
3. Para probarlo en local con Docker:

   ```bash
   docker build -t dashboard-sprint-mkt .
   docker run -p 3000:3000 -e LINEAR_API_KEY=lin_api_xxxxxxxxxxxxxxxxxxxxxxxx dashboard-sprint-mkt
   ```

4. O con `docker-compose` (crea un `.env` local con `LINEAR_API_KEY=...` en la raíz del proyecto):

   ```bash
   docker compose up --build
   ```

## Estados manejados en la interfaz

- **Falta la API Key**: se muestra un aviso claro en vez de un dashboard vacío.
- **Sin ciclo activo**: se indica explícitamente que no hay ciclo activo para el equipo FUN.
- **Sin issues con etiqueta MKT**: se indica explícitamente, la tabla no se queda vacía sin explicación.
- **Errores de red o de la API de Linear**: mensaje legible con botón de reintentar.
