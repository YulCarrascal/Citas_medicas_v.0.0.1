# Despliegue gratuito en Render + TiDB Cloud

Esta guía publica la app **Citas Médicas** para que funcione desde cualquier dispositivo en internet, 100% gratis.

## Arquitectura

| Pieza | Servicio | Coste |
|---|---|---|
| Código | GitHub | $0 |
| App Node.js + Express | **Render Free Web Service** | $0 |
| Base de datos MySQL | **TiDB Cloud Starter** (MySQL compatible) | $0 |
| URL pública | `https://citas-medicas.onrender.com` | $0 |

## Requisitos previos

- Cuenta en [GitHub](https://github.com/) (el repo ya está subido: `YulCarrascal/Citas_medicas_v.0.0.1`).
- Cuenta en [TiDB Cloud](https://tidbcloud.com/).
- Cuenta en [Render](https://render.com/).

---

## Paso 1 — Crear la base de datos en TiDB Cloud (sin tarjeta)

1. Inicia sesión en [TiDB Cloud](https://tidbcloud.com/) y crea una instancia **Starter** (plan Free).
2. Elige región **Oregon (us-west-2)** para que quede cerca de Render.
3. Genera la contraseña y **guárdala**.
4. Anota estos datos:
   - Host: `gateway01.us-west-2.prod.aws.tidbcloud.com`
   - Puerto: `4000`
   - Usuario: `<prefijo>.root`
   - Contraseña: la que generaste
   - Base: `test` (TiDB ya trae esta base creada)

5. En **Settings → Networking → Public Endpoint → IP Access List**, agrega una regla:
   - **Start IP address:** `0.0.0.0`
   - **End IP address:** `255.255.255.255`
   - **Nombre:** `Allow_all_public_connections`
   Esto permite que Render (IPs dinámicas) y tu PC se conecten a TiDB.

> ⚠️ TiDB Cloud no acepta `0.0.0.0/0` como rango. Debes usar `0.0.0.0 - 255.255.255.255`.

> TiDB Cloud Starter solo acepta conexiones TLS. El código ya está preparado para ello (`DB_SSL=true`).

> **Problemas conocidos resueltos (compatibilidad con TiDB Cloud Starter):**
> - **`CREATE DATABASE`**: TiDB Starter no permite crear bases de datos. Se usa la base `test` existente (`DB_NOMBRE=test`).
> - **`GENERATED ALWAYS AS ... STORED`**: TiDB no soporta columnas generadas STORED en el plan gratuito. Se removió la columna `clave_unica` de `recursos/schema-tidb.sql`.
> - **`CHECK constraints`**: Pueden fallar en TiDB Starter. Se removieron del esquema adaptado.
> - **`ENGINE=InnoDB`**: Innecesario en TiDB, se eliminó.
> - El script `inicializarBaseDatos.js` detecta TiDB automáticamente cuando `DB_SSL=true` y usa `recursos/schema-tidb.sql`.

---

## Paso 2 — Crear el archivo de entorno para cargar la base desde tu PC

Crea un archivo `.env.nube` en la raíz del proyecto (no se sube a GitHub):

```env
DB_HOST=gateway01.us-west-2.prod.aws.tidbcloud.com
DB_PORT=4000
DB_USUARIO=<prefijo>.root
DB_PASSWORD=TU_CONTRASENA_DE_TIDB
DB_NOMBRE=test
DB_SSL=true
DB_CONEXIONES=5
JWT_SECRETO=un_secreto_largo_y_aleatorio_de_64_caracteres_o_mas
JWT_EXPIRACION=15m
```

Luego instala dependencias y carga el esquema + datos demo en TiDB:

```powershell
pnpm install
$env:ENV_FILE=".env.nube"
pnpm db:init
```

Esto crea las tablas, especialidades, usuarios de demo, horarios y citas directamente en TiDB Cloud.

Cuentas de prueba (contraseña: `clave123`):

| Rol | Correo |
|-----|--------|
| Administrador | laura.admin@correo.com |
| Médico | carlos.gomez@correo.com |
| Médico | maria.rodriguez@correo.com |
| Médico | andres.martinez@correo.com |
| Paciente | ana.perez@correo.com |
| Paciente | juan.torres@correo.com |

---

## Paso 3 — Subir los cambios a GitHub

```powershell
git add .
git commit -m "Preparar despliegue en Render + TiDB"
git push origin main
```

---

## Paso 4 — Desplegar en Render

1. Ve a [Render Dashboard](https://dashboard.render.com/).
2. Clic en **New → Web Service**.
3. Conecta tu cuenta de GitHub y selecciona el repo `YulCarrascal/Citas_medicas_v.0.0.1`.
4. Configura:
   - **Name:** `citas-medicas-web`
   - **Region:** `Oregon (us-west-2)`
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install --omit=dev`
   - **Start Command:** `npm start`
   - **Plan:** `Free`
5. Agrega las variables de entorno:

| Variable | Valor |
|---|---|
| `NODE_VERSION` | `20` |
| `DB_HOST` | host de TiDB |
| `DB_PORT` | `4000` |
| `DB_USUARIO` | `<prefijo>.root` |
| `DB_PASSWORD` | contraseña de TiDB |
| `DB_NOMBRE` | `test` |
| `DB_SSL` | `true` |
| `DB_CONEXIONES` | `5` |
| `JWT_SECRETO` | cadena aleatoria larga (64+ caracteres) |
| `JWT_EXPIRACION` | `15m` |

6. Clic en **Create Web Service**.

Render construirá y desplegará la app. La URL será algo como:
`https://citas-medicas-web.onrender.com`

---

## Paso 5 — Verificar que funciona

1. Abre `https://TU_URL.onrender.com/api/estado` → debe devolver:
   ```json
   {"mensaje":"API de citas medicas activa"}
   ```
2. Abre `https://TU_URL.onrender.com/` → verás la página de inicio.
3. Inicia sesión con `laura.admin@correo.com` / `clave123`.
4. Prueba desde el celular: abre la misma URL en el navegador móvil.

---

## Paso 6 (opcional) — Evitar que Render se duerma

Render Free duerme el servicio tras 15 minutos sin tráfico. El primer acceso tarda ~1 minuto en despertar.

Para mantenerlo activo, crea un cron gratuito en [cron-job.org](https://cron-job.org/) que haga `GET` a `https://TU_URL.onrender.com/api/estado` cada 10 minutos.

---

## Limitaciones importantes

- **Render Free:** duerme tras 15 min sin tráfico; 750 horas/mes (alcanzan para un mes con el ping cada 10 min).
- **TiDB Free:** 5 GiB y 50 millones de Request Units por mes. Si se agota, la instancia se limita hasta el mes siguiente.
- **Firewall de TiDB:** regla `Allow_all_public_connections` (`0.0.0.0 - 255.255.255.255`) porque Render usa IPs de salida dinámicas. Es aceptable para una demo con TLS y contraseña fuerte, no para producción real.
- **Base de datos:** TiDB Starter no permite crear bases nuevas, por eso se usa la base `test` existente (`DB_NOMBRE=test`).

---

## Archivos modificados para el despliegue

| Archivo | Cambio |
|---|---|
| `src/servidor.js` | Usa `PORT` (Render) además de `PUERTO` |
| `src/configuracion/baseDeDatos.js` | SSL cuando `DB_SSL=true`, conexiones configurables |
| `scripts/inicializarBaseDatos.js` | SSL + soporte de `ENV_FILE` |
| `.env.example` | Documenta `PORT`, `DB_SSL`, `DB_CONEXIONES` |
| `.gitignore` | Ignora `.env.*` (excepto `.env.example`) |
| `package.json` | Declara `engines.node >=20` |
| `render.yaml` | Blueprint de despliegue en Render |
| `DESPLIEGUE.md` | Esta guía |
