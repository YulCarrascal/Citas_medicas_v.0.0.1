# Despliegue gratuito con AlwaysData + Render (alternativa a TiDB)

Esta guía usa **AlwaysData (plan Free)** como base de datos MySQL y **Render Free** como hosting de la app Node.js. Todo gratis, sin tarjeta de crédito.

## Por qué AlwaysData

- Plan Free de por vida (0 €/mes).
- MySQL estándar (compatible con el esquema original `recursos/schema.sql`).
- Panel web para administrar la base de datos.
- No tiene las restricciones de TiDB Starter (sí permite `CREATE DATABASE`, columnas generadas, etc.).

---

## Paso 1 — Crear cuenta y base de datos en AlwaysData

1. Ve a [https://www.alwaysdata.com/en/register/](https://www.alwaysdata.com/en/register/) y crea una cuenta con el plan **Free** (100 MB pack).
2. Confirma tu correo e inicia sesión en el panel: [https://admin.alwaysdata.com](https://admin.alwaysdata.com).
3. Ve a **Databases → MySQL** y haz clic en **Add a database**.
   - **Name:** `citas_medicas` (o el nombre que prefieras, ej. `tuusuario_citas`)
   - Anota el nombre exacto que te asigna (AlwaysData suele prefijarlo con tu nombre de cuenta).
4. Ve a **Databases → MySQL → Users** (o la sección de usuarios MySQL) y crea/verifica un usuario con acceso a esa base.
   - Anota: **usuario**, **contraseña**.
5. En la página de MySQL, busca el **Host** de conexión. Normalmente es:
   - `mysql-[tu-cuenta].alwaysdata.net`
   - Puerto: `3306`

> **Nota:** AlwaysData puede requerir que habilites conexiones remotas para la base. Revisa en el panel que el acceso remoto esté permitido.

---

## Paso 2 — Configurar `.env.nube` en tu PC

Crea o edita `.env.nube` en la raíz del proyecto:

```env
DB_HOST=mysql-tu-cuenta.alwaysdata.net
DB_PORT=3306
DB_USUARIO=tu-cuenta_usuario
DB_PASSWORD=tu_contraseña
DB_NOMBRE=tu-cuenta_citas_medicas
DB_SSL=false
DB_CONEXIONES=5

JWT_SECRETO=un_secreto_largo_y_aleatorio_de_64_caracteres
JWT_EXPIRACION=15m
```

> Si AlwaysData exige SSL, cambia `DB_SSL=true`. El script usará el esquema MySQL estándar (`schema.sql`), no el de TiDB.

---

## Paso 3 — Cargar la base de datos

Desde la raíz del proyecto en PowerShell:

```powershell
pnpm install
$env:ENV_FILE=".env.nube"
pnpm db:init
```

Deberías ver:

```
Ejecutando recursos/schema.sql ...
Base de datos y tablas creadas.
6 usuarios de demostracion creados.
Horarios de demostracion creados.
Citas de demostracion creadas.
Base de datos inicializada correctamente.
```

Cuentas de prueba (contraseña: `clave123`):
- Administrador: `laura.admin@correo.com`
- Médico: `carlos.gomez@correo.com`
- Paciente: `ana.perez@correo.com`

---

## Paso 4 — Desplegar en Render

1. Ve a [render.com](https://render.com/) → **New → Web Service**.
2. Conecta GitHub y selecciona `YulCarrascal/Citas_medicas_v.0.0.1`.
3. Configura:
   - **Name:** `citas-medicas-web`
   - **Region:** cualquiera (Frankfurt está más cerca de AlwaysData Europa, pero Oregon también funciona)
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Plan:** `Free`
4. Variables de entorno:

| Variable | Valor |
|---|---|
| `NODE_VERSION` | `20` |
| `DB_HOST` | `mysql-tu-cuenta.alwaysdata.net` |
| `DB_PORT` | `3306` |
| `DB_USUARIO` | `tu-cuenta_usuario` |
| `DB_PASSWORD` | tu contraseña |
| `DB_NOMBRE` | `tu-cuenta_citas_medicas` |
| `DB_SSL` | `false` (o `true` si AlwaysData lo requiere) |
| `DB_CONEXIONES` | `5` |
| `JWT_SECRETO` | cadena aleatoria larga (64+ caracteres) |
| `JWT_EXPIRACION` | `15m` |

5. Clic en **Create Web Service**.

---

## Paso 5 — Verificar

- `https://TU_URL.onrender.com/api/estado` → `{"mensaje":"API de citas medicas activa"}`
- `https://TU_URL.onrender.com/` → login con `laura.admin@correo.com` / `clave123`

---

## Alternativa: Cloudflare Tunnel (otro PC, sin Render)

Si quieres ejecutar la web desde otro PC sin Render:

1. En ese PC: instala Node.js 20+, pnpm y [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/).
2. Clona el repo: `git clone https://github.com/YulCarrascal/Citas_medicas_v.0.0.1.git`
3. Crea `.env` con las credenciales de AlwaysData (iguales al Paso 2).
4. Ejecuta:
   ```powershell
   pnpm install
   pnpm start
   ```
5. En otra terminal:
   ```powershell
   cloudflared tunnel --url http://localhost:3000
   ```
6. Cloudflare te dará una URL pública `https://....trycloudflare.com`. Compártela.

> **Nota:** La URL cambia cada vez que reinicias cloudflared. El PC debe quedarse encendido.

---

## Notas importantes

- **AlwaysData Free:** 100 MB de disco, suficiente para este MVP. Si se llena, borra datos de prueba.
- **Render Free:** duerme tras 15 min sin tráfico; primer acceso tarda ~1 min. Usa cron-job.org para hacer ping a `/api/estado` cada 10 min.
- **Seguridad:** No subas `.env` ni `.env.nube` a GitHub. Ya están en `.gitignore`.
- El código detecta automáticamente TiDB vs MySQL estándar: si `DB_HOST` contiene `tidbcloud` usa `schema-tidb.sql`, de lo contrario usa `schema.sql`.
