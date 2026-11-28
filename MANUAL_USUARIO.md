# Manual de Usuario
## Sistema de Citas Médicas - MediCitas (Versión Web MVP)

---

**Proyecto:** Sistema de Citas Médicas  
**Versión:** 1.0.0 (MVP Web)  
**Fecha de elaboración:** 28 de noviembre de 2026  
**Elaborado por:** Yulevinso Carrascal  
**Evidencia base:** GA7-220501096-AA3-EV01  
**URL del sistema:** https://citas-medicas-v-0-0-1.onrender.com  
**Repositorio:** https://github.com/YulCarrascal/Citas_medicas_v.0.0.1.git  

---

## Tabla de contenido

1. [Introducción](#1-introducción)
2. [Objetivo del manual](#2-objetivo-del-manual)
3. [Alcance del sistema](#3-alcance-del-sistema)
4. [Requisitos para usar el sistema](#4-requisitos-para-usar-el-sistema)
5. [Acceso al sistema](#5-acceso-al-sistema)
6. [Roles y permisos](#6-roles-y-permisos)
7. [Cuentas de prueba](#7-cuentas-de-prueba)
8. [Descripción general de la interfaz](#8-descripción-general-de-la-interfaz)
9. [Funcionalidades del módulo público](#9-funcionalidades-del-módulo-público)
10. [Funcionalidades del rol Paciente](#10-funcionalidades-del-rol-paciente)
11. [Funcionalidades del rol Médico](#11-funcionalidades-del-rol-médico)
12. [Funcionalidades del rol Administrador](#12-funcionalidades-del-rol-administrador)
13. [Reglas de negocio del sistema](#13-reglas-de-negocio-del-sistema)
14. [Mensajes y validaciones del sistema](#14-mensajes-y-validaciones-del-sistema)
15. [Solución de problemas frecuentes](#15-solución-de-problemas-frecuentes)
16. [Recomendaciones de seguridad para el usuario](#16-recomendaciones-de-seguridad-para-el-usuario)
17. [Glosario](#17-glosario)
18. [Información de soporte y entrega](#18-información-de-soporte-y-entrega)

---

## 1. Introducción

**MediCitas** es una aplicación web para la gestión de citas médicas. Permite a los pacientes consultar médicos por especialidad, revisar disponibilidad, agendar citas, cancelarlas o reprogramarlas. También permite a los médicos administrar su agenda y bloques de disponibilidad, y a los administradores gestionar usuarios, especialidades, horarios y reportes.

El sistema está compuesto por:
- **Frontend web:** HTML, CSS (StyleX) y JavaScript, accesible desde navegador.
- **API REST:** Node.js + Express.
- **Base de datos:** MySQL compatible (TiDB Cloud en el despliegue actual).

La aplicación se encuentra desplegada y accesible desde cualquier dispositivo con conexión a internet en:

> **https://citas-medicas-v-0-0-1.onrender.com**

---

## 2. Objetivo del manual

Este manual tiene como objetivo orientar a los usuarios finales (pacientes, médicos y administradores) en el uso correcto de todas las funcionalidades del sistema MediCitas. Describe paso a paso cómo acceder, operar cada módulo, comprender las reglas de negocio y resolver problemas comunes.

---

## 3. Alcance del sistema

### 3.1 Funcionalidades incluidas (MVP)

| Módulo | Funcionalidades |
|---|---|
| Público | Ver página de inicio, buscar médicos por especialidad, consultar disponibilidad, registrarse, iniciar sesión |
| Paciente | Agendar cita, ver mis citas, cancelar cita, reprogramar cita, consultar perfil |
| Médico | Ver citas asignadas (agenda), crear bloques de disponibilidad, consultar horarios |
| Administrador | Resumen general, crear/gestionar médicos, crear/gestionar especialidades, gestionar horarios de médicos, reporte de citas por mes |

### 3.2 Funcionalidades fuera de alcance (no incluidas en este MVP)

- Recordatorios por correo electrónico o SMS.
- Pagos en línea.
- Historia clínica.
- Carga de archivos o imágenes médicas.
- Chat en tiempo real.
- Aplicación móvil nativa (el sistema es web responsive).

---

## 4. Requisitos para usar el sistema

### 4.1 Requisitos de hardware
- Computador, tablet o teléfono inteligente con acceso a internet.
- Pantalla con resolución mínima recomendada: 360px de ancho (compatible con móviles).

### 4.2 Requisitos de software
- Navegador web actualizado. Recomendados:
  - Google Chrome (versión reciente)
  - Microsoft Edge (versión reciente)
  - Mozilla Firefox (versión reciente)
  - Safari (versión reciente)
- JavaScript habilitado en el navegador.
- Cookies/almacenamiento local habilitado (el sistema guarda la sesión en `localStorage`).

### 4.3 Requisitos de conexión
- Conexión a internet estable.
- Acceso a la URL: `https://citas-medicas-v-0-0-1.onrender.com`

> **Nota:** En el plan gratuito de Render, el servidor puede entrar en reposo tras 15 minutos sin actividad. La primera carga después del reposo puede tardar aproximadamente 1 minuto.

---

## 5. Acceso al sistema

### 5.1 Ingresar al sistema

1. Abra su navegador web.
2. Ingrese la URL: `https://citas-medicas-v-0-0-1.onrender.com`
3. Se mostrará la página de inicio de MediCitas.

### 5.2 Iniciar sesión

1. En la página de inicio, haga clic en **"Iniciar sesión"** (o navegue a `login.html`).
2. Ingrese su **correo electrónico**.
3. Ingrese su **contraseña**.
4. Haga clic en el botón **"Ingresar"**.
5. Si las credenciales son correctas, el sistema lo redirige según su rol:
   - **Paciente:** a la página de agendar citas / mis citas.
   - **Médico:** a la página de agenda médica.
   - **Administrador:** al panel de administración.

### 5.3 Cerrar sesión

1. En la barra de navegación superior, haga clic en **"Cerrar sesión"**.
2. El sistema elimina la sesión local y lo redirige a la página de inicio de sesión.

### 5.4 Sesión expirada

- El token de autenticación (JWT) tiene una duración de **15 minutos**.
- Si la sesión expira, el sistema mostrará un mensaje indicando que debe iniciar sesión nuevamente.
- Vuelva a ingresar sus credenciales para continuar.

---

## 6. Roles y permisos

El sistema maneja tres roles con permisos diferenciados:

| Funcionalidad | Público (sin sesión) | Paciente | Médico | Administrador |
|---|:---:|:---:|:---:|:---:|
| Ver página de inicio | ✅ | ✅ | ✅ | ✅ |
| Buscar médicos por especialidad | ✅ | ✅ | ✅ | ✅ |
| Ver disponibilidad de un médico | ✅ | ✅ | ✅ | ✅ |
| Registrarse como paciente | ✅ | ❌ | ❌ | ❌ |
| Iniciar sesión | ✅ | ✅ | ✅ | ✅ |
| Agendar cita | ❌ | ✅ | ❌ | ❌ |
| Ver mis citas | ❌ | ✅ | ❌ | ❌ |
| Cancelar/reprogramar cita propia | ❌ | ✅ | ❌ | ✅* |
| Ver agenda de citas asignadas | ❌ | ❌ | ✅ (propia) | ✅ |
| Gestionar horarios propios | ❌ | ❌ | ✅ | ✅ |
| Crear médicos | ❌ | ❌ | ❌ | ✅ |
| Gestionar especialidades | ❌ | ❌ | ❌ | ✅ |
| Gestionar horarios de cualquier médico | ❌ | ❌ | ❌ | ✅ |
| Ver reporte de citas por mes | ❌ | ❌ | ❌ | ✅ |
| Ver resumen general | ❌ | ❌ | ❌ | ✅ |

\* El administrador puede gestionar citas según las reglas del sistema.

---

## 7. Cuentas de prueba

El sistema incluye las siguientes cuentas de demostración. Todas usan la contraseña: **`clave123`**

| Rol | Nombre | Correo electrónico | Especialidad / Nota |
|---|---|---|---|
| Administrador | Laura Sistemas | `laura.admin@correo.com` | Acceso total al panel |
| Médico | Carlos Gomez | `carlos.gomez@correo.com` | Medicina general |
| Médico | Maria Rodriguez | `maria.rodriguez@correo.com` | Pediatría |
| Médico | Andres Martinez | `andres.martinez@correo.com` | Dermatología |
| Paciente | Ana Perez | `ana.perez@correo.com` | Paciente de prueba |
| Paciente | Juan Torres | `juan.torres@correo.com` | Paciente de prueba |

> **Importante:** Estas son cuentas de prueba con datos ficticios. No utilice información real o sensible en este entorno de demostración.

---

## 8. Descripción general de la interfaz

### 8.1 Estructura común de las páginas

Todas las páginas comparten la siguiente estructura:

1. **Cabecera (header):** 
   - Logo y nombre "MediCitas" (enlace a inicio).
   - Menú de navegación (cambia según el rol y si hay sesión activa).
2. **Contenido principal (main):** 
   - Título de la sección.
   - Formularios, tablas, tarjetas o listados según la funcionalidad.
3. **Pie de página (footer):** 
   - Texto: "Sistema de Citas Médicas · Versión web MVP".

### 8.2 Elementos de interfaz frecuentes

| Elemento | Descripción |
|---|---|
| **Tarjeta (card)** | Contenedor visual con información agrupada (médico, cita, formulario). |
| **Formulario** | Campos de entrada con etiquetas y botón de acción. |
| **Tabla** | Listado de registros (citas, horarios, usuarios) con columnas. |
| **Mensaje de alerta** | Aviso de éxito (verde), error (rojo) o información (azul). |
| **Botón primario** | Acción principal (ej. "Ingresar", "Confirmar cita", "Guardar"). |
| **Botón secundario** | Acción alternativa (ej. "Cancelar", "Volver"). |
| **Selector (dropdown)** | Lista desplegable para elegir especialidad, médico, día, etc. |
| **Campo de fecha** | Selector de fecha para consultar disponibilidad o agendar. |
| **Franja de tiempo** | Botón seleccionable que representa un horario disponible de 30 minutos. |

### 8.3 Navegación por rol

- **Sin sesión:** Inicio, Iniciar sesión, Registrarse.
- **Paciente:** Inicio, Agendar cita, Mis citas, Cerrar sesión.
- **Médico:** Inicio, Mi agenda, Cerrar sesión.
- **Administrador:** Inicio, Panel admin, Cerrar sesión.

---

## 9. Funcionalidades del módulo público

Estas funciones están disponibles sin necesidad de iniciar sesión.

### 9.1 Página de inicio (`index.html`)

**Propósito:** Presentar el sistema y permitir la búsqueda de médicos.

**Elementos:**
- Sección hero con mensaje: "Tu salud, agendada en segundos".
- Botón "Buscar médico" (desplaza a la sección de búsqueda).
- Botón "Crear cuenta" (lleva al registro).

**Pasos de uso:**
1. Ingrese a la URL del sistema.
2. Lea la información de bienvenida.
3. Use los botones para buscar médico o crear cuenta.

### 9.2 Buscar médicos por especialidad

**Propósito:** Permitir al visitante consultar qué médicos están disponibles según la especialidad.

**Pasos:**
1. En la página de inicio, vaya a la sección "Encuentra tu médico".
2. En el selector **"Especialidad"**, elija una opción (o deje "Todas las especialidades").
3. Haga clic en **"Buscar"**.
4. El sistema mostrará tarjetas con los médicos que coinciden, incluyendo:
   - Nombre del médico.
   - Especialidad.
   - Botón/acción para ver disponibilidad o agendar (según diseño).

**Resultado esperado:** Lista de médicos filtrada por la especialidad seleccionada.

### 9.3 Consultar disponibilidad de un médico

**Propósito:** Ver las franjas horarias disponibles de un médico en una fecha específica.

**Pasos:**
1. Seleccione un médico (desde la búsqueda o desde la página de agendar).
2. Elija una **fecha** en el selector de fecha.
3. Haga clic en **"Ver disponibilidad"** (si aplica).
4. El sistema muestra las franjas disponibles en intervalos de **30 minutos**.

**Resultado esperado:** Se muestran solo los horarios libres dentro de los bloques de disponibilidad configurados por el médico.

---

## 10. Funcionalidades del rol Paciente

### 10.1 Registro de paciente (`registro.html`)

**Propósito:** Crear una cuenta nueva con rol paciente.

**Campos del formulario:**
| Campo | Tipo | Obligatorio | Validación |
|---|---|:---:|---|
| Nombre completo | Texto | Sí | Mínimo 3 caracteres |
| Correo electrónico | Email | Sí | Formato de correo válido, único en el sistema |
| Teléfono | Tel | No | Opcional |
| Contraseña | Password | Sí | Mínimo 6 caracteres |
| Confirmar contraseña | Password | Sí | Debe coincidir con la contraseña |

**Pasos:**
1. Haga clic en **"Registrarse"** o **"Crear cuenta"**.
2. Complete el formulario.
3. Haga clic en **"Registrarme"**.
4. Si los datos son válidos, el sistema crea la cuenta y muestra un mensaje de éxito.
5. Luego puede iniciar sesión con su correo y contraseña.

**Mensajes posibles:**
- Éxito: cuenta creada correctamente.
- Error: correo ya registrado, contraseñas no coinciden, campos inválidos.

### 10.2 Iniciar sesión como paciente (`login.html`)

**Pasos:**
1. Ingrese correo y contraseña.
2. Clic en **"Ingresar"**.
3. Redirección a la zona de paciente.

### 10.3 Agendar una cita (`agendar.html`)

**Propósito:** Reservar una cita médica con un médico en una fecha y hora disponibles.

**Precondiciones:**
- El usuario debe haber iniciado sesión como **paciente**.
- El médico debe tener bloques de disponibilidad configurados.
- La franja seleccionada debe estar libre.

**Campos del formulario:**
| Campo | Tipo | Obligatorio | Descripción |
|---|---|:---:|---|
| Médico | Selector | Sí | Lista de médicos disponibles |
| Fecha | Fecha | Sí | Día de la cita (debe ser futuro) |
| Franja horaria | Selección | Sí | Bloque de 30 minutos disponible |
| Motivo de la consulta | Texto largo | Sí | Entre 5 y 255 caracteres |

**Pasos:**
1. Inicie sesión como paciente.
2. Vaya a **"Agendar cita"**.
3. Seleccione el **médico** de la lista.
4. Seleccione la **fecha** deseada.
5. Haga clic en **"Ver disponibilidad"**.
6. El sistema mostrará las franjas disponibles (intervalos de 30 min).
7. Haga clic en una franja para seleccionarla.
8. Escriba el **motivo de la consulta**.
9. Haga clic en **"Confirmar cita"**.

**Resultado esperado:**
- El sistema valida la disponibilidad en el servidor.
- Si la franja está libre, la cita se crea con estado **"agendada"**.
- Se muestra mensaje de confirmación.

**Validaciones importantes:**
- No se puede agendar en una fecha pasada.
- No se puede agendar en una franja ocupada.
- El motivo es obligatorio (5-255 caracteres).
- Solo un paciente autenticado puede agendar (y solo a su nombre).

### 10.4 Ver mis citas (`mis-citas.html`)

**Propósito:** Consultar el historial de citas del paciente.

**Pasos:**
1. Inicie sesión como paciente.
2. Vaya a **"Mis citas"**.
3. El sistema muestra el listado de sus citas con información como:
   - Médico y especialidad.
   - Fecha y hora.
   - Motivo.
   - Estado (agendada, reprogramada, cancelada, atendida).

**Acciones disponibles desde esta pantalla:**
- **Cancelar cita** (si cumple la regla de anticipación).
- **Reprogramar cita** (si cumple la regla de anticipación).
- **Agendar nueva cita** (botón de acceso rápido).

### 10.5 Cancelar una cita

**Propósito:** Cancelar una cita previamente agendada.

**Precondiciones:**
- La cita debe pertenecer al paciente autenticado.
- Deben faltar **al menos 2 horas** para la hora de la cita.
- La cita debe estar en estado agendada o reprogramada.

**Pasos:**
1. Vaya a **"Mis citas"**.
2. Localice la cita que desea cancelar.
3. Haga clic en **"Cancelar"**.
4. Confirme la acción si el sistema lo solicita.
5. El sistema cambia el estado de la cita a **"cancelada"**.

**Resultado esperado:** La cita aparece como cancelada y la franja queda libre para otros pacientes.

**Error común:** Si falta menos de 2 horas, el sistema rechaza la cancelación con un mensaje de error.

### 10.6 Reprogramar una cita

**Propósito:** Cambiar la fecha y/o hora de una cita existente.

**Precondiciones:**
- La cita debe pertenecer al paciente autenticado.
- Deben faltar **al menos 2 horas** para la hora original.
- La nueva franja debe estar disponible.

**Pasos:**
1. Vaya a **"Mis citas"**.
2. Haga clic en **"Reprogramar"** en la cita deseada.
3. Se abre una ventana (modal) de reprogramación.
4. Seleccione la **nueva fecha**.
5. Haga clic en **"Ver disponibilidad"**.
6. Seleccione una nueva **franja horaria**.
7. Haga clic en **"Guardar cambio"**.

**Resultado esperado:** La cita se actualiza con la nueva fecha/hora y su estado pasa a **"reprogramada"** (o se mantiene según la regla de negocio implementada).

**Validaciones:**
- Misma regla de 2 horas de anticipación.
- La nueva franja debe estar libre.
- No se puede reprogramar al pasado.

---

## 11. Funcionalidades del rol Médico

### 11.1 Agenda del médico (`medico.html`)

**Propósito:** Permitir al médico ver las citas que tiene asignadas.

**Pasos:**
1. Inicie sesión con una cuenta de rol **médico**.
2. Vaya a **"Mi agenda"**.
3. El sistema muestra una tabla con las citas asignadas, incluyendo:
   - Paciente.
   - Fecha y hora.
   - Motivo.
   - Estado.

**Resultado esperado:** El médico solo ve sus propias citas (no las de otros médicos).

### 11.2 Gestión de bloques de disponibilidad

**Propósito:** Definir los días y horarios en que el médico atiende.

**Campos del formulario "Agregar bloque":**
| Campo | Tipo | Obligatorio | Descripción |
|---|---|:---:|---|
| Día de la semana | Selector | Sí | Domingo (0) a Sábado (6) |
| Hora inicio | Time | Sí | Hora de inicio del bloque (ej. 08:00) |
| Hora fin | Time | Sí | Hora de fin del bloque (ej. 12:00) |

**Pasos:**
1. En "Mi agenda", vaya a la sección **"Mis bloques de disponibilidad"**.
2. Complete el formulario "Agregar bloque".
3. Seleccione el día, hora inicio y hora fin.
4. Haga clic en **"Guardar bloque"**.

**Resultado esperado:** El bloque aparece en la tabla de horarios del médico. Los pacientes podrán ver franjas de 30 minutos dentro de ese bloque al agendar.

**Reglas:**
- La hora fin debe ser mayor que la hora inicio.
- Los bloques definen la ventana de atención; las citas se ofrecen en intervalos de 30 minutos.
- El médico solo puede gestionar sus propios horarios.

### 11.3 Consulta de horarios

**Propósito:** Ver los bloques de disponibilidad configurados.

**Pasos:**
1. En la sección "Mis bloques de disponibilidad", revise la tabla.
2. Cada fila muestra día, hora inicio, hora fin y estado.

---

## 12. Funcionalidades del rol Administrador

### 12.1 Panel de administración (`admin.html`)

**Propósito:** Centralizar la gestión del sistema.

Al ingresar como administrador, se muestra el panel con:
- Resumen general (tarjetas con conteos).
- Sección de médicos.
- Sección de especialidades.
- Sección de horarios por médico.
- Reporte de citas por mes.

### 12.2 Resumen general

**Propósito:** Visualizar métricas rápidas del sistema.

**Información mostrada (según implementación):**
- Total de usuarios / pacientes / médicos.
- Total de citas.
- Citas por estado u otros indicadores.

**Pasos:**
1. Inicie sesión como administrador.
2. Acceda al **Panel de administración**.
3. Observe la sección "Resumen general" en la parte superior.

### 12.3 Gestión de médicos

#### 12.3.1 Ver médicos registrados
- La tabla "Médicos registrados" muestra nombre, correo, especialidad, estado, etc.

#### 12.3.2 Crear nuevo médico

**Campos:**
| Campo | Tipo | Obligatorio |
|---|---|:---:|
| Nombre completo | Texto | Sí |
| Correo electrónico | Email | Sí |
| Contraseña inicial | Password | Sí (mín. 6) |
| Especialidad | Selector | Sí |
| Registro profesional | Texto | No |
| Teléfono | Tel | No |

**Pasos:**
1. Complete el formulario "Nuevo médico".
2. Seleccione la especialidad.
3. Haga clic en **"Crear medico"**.
4. El sistema crea el usuario con rol **médico**.

**Resultado esperado:** El médico aparece en la tabla y puede iniciar sesión con el correo y contraseña asignados.

#### 12.3.3 Activar/desactivar médico
- Según la implementación, el administrador puede cambiar el estado activo/inactivo de un médico desde la tabla.

### 12.4 Gestión de especialidades

#### 12.4.1 Ver especialidades
- Tabla con nombre y descripción de cada especialidad.

#### 12.4.2 Crear especialidad

**Campos:**
| Campo | Tipo | Obligatorio |
|---|---|:---:|
| Nombre | Texto | Sí (mín. 3) |
| Descripción | Texto | No |

**Pasos:**
1. Complete el formulario "Nueva especialidad".
2. Haga clic en **"Crear especialidad"**.

#### 12.4.3 Editar/eliminar especialidad
- El administrador puede actualizar o eliminar especialidades según los controles disponibles en la tabla (sujeto a restricciones de integridad, por ejemplo, si hay médicos asociados).

### 12.5 Gestión de horarios por médico (admin)

**Propósito:** Permitir al administrador configurar horarios de cualquier médico.

**Pasos:**
1. En la sección "Horarios por medico", seleccione un médico del selector.
2. El sistema carga los bloques de horario de ese médico.
3. Para agregar un bloque, use el formulario "Agregar bloque de horario":
   - Día de la semana.
   - Hora inicio.
   - Hora fin.
4. Haga clic en **"Agregar bloque"**.

**Resultado esperado:** El bloque queda registrado para el médico seleccionado.

### 12.6 Reporte de citas por mes

**Propósito:** Consultar cuántas citas se registraron en un mes específico.

**Campos:**
| Campo | Tipo | Obligatorio |
|---|---|:---:|
| Año | Número | Sí (2020-2100) |
| Mes | Número | Sí (1-12) |

**Pasos:**
1. Vaya a la sección "Reporte de citas por mes".
2. Ingrese el **año** y el **mes**.
3. Haga clic en **"Consultar"**.
4. El sistema muestra el resultado del reporte.

**Resultado esperado:** Se visualiza la cantidad/información de citas correspondientes al periodo consultado.

---

## 13. Reglas de negocio del sistema

Estas reglas son aplicadas por el sistema y el usuario debe conocerlas:

1. **Registro público solo para pacientes:** El registro abierto crea cuentas con rol paciente. Los médicos los crea el administrador.
2. **Autenticación obligatoria para acciones sensibles:** Agendar, ver mis citas, cancelar, reprogramar, agenda médica y panel admin requieren sesión iniciada.
3. **Cita solo a nombre propio:** Un paciente solo puede agendar citas para sí mismo.
4. **Fecha futura:** No se pueden agendar citas en fechas/horas pasadas.
5. **Disponibilidad real:** La franja debe corresponder a un bloque de horario activo del médico.
6. **Sin solapamiento:** No puede haber dos citas activas del mismo médico en la misma fecha y hora. El sistema valida esto en el servidor.
7. **Anticipación de 2 horas:** Para cancelar o reprogramar, deben faltar al menos 2 horas para la cita.
8. **Duración de cita:** Cada cita ocupa un bloque de **30 minutos**.
9. **Estados de cita:** `agendada`, `reprogramada`, `cancelada`, `atendida`.
10. **Privacidad por rol:** Un paciente solo ve sus propias citas; un médico solo ve su agenda.
11. **Contraseñas seguras:** Las contraseñas se almacenan cifradas con bcrypt; nunca se muestran en pantalla.
12. **Expiración de sesión:** El token JWT expira en 15 minutos.

---

## 14. Mensajes y validaciones del sistema

### 14.1 Mensajes de éxito (ejemplos)
- "Cuenta creada correctamente."
- "Inicio de sesión exitoso."
- "Cita agendada correctamente."
- "Cita cancelada correctamente."
- "Cita reprogramada correctamente."
- "Horario creado correctamente."

### 14.2 Mensajes de error comunes

| Mensaje / Situación | Causa probable | Acción recomendada |
|---|---|---|
| "Credenciales inválidas" | Correo o contraseña incorrectos | Verificar datos; usar cuenta de prueba si aplica |
| "El correo ya está registrado" | Email duplicado en registro | Usar otro correo o iniciar sesión |
| "Las contraseñas no coinciden" | Confirmación diferente | Reescribir la contraseña |
| "Su sesión expiró. Inicie sesión nuevamente." | Token JWT vencido (15 min) | Volver a iniciar sesión |
| "No fue posible conectar con el servidor" | Servidor dormido o sin internet | Esperar 1 min (Render Free) o verificar conexión |
| "La franja no está disponible" | Otro paciente tomó la cita | Seleccionar otra franja |
| "Debe cancelar/reprogramar con al menos 2 horas de anticipación" | Regla de negocio | Elegir otra cita o contactar administración |
| "Campos obligatorios" | Formulario incompleto | Completar todos los campos requeridos |
| 403 / "No autorizado" | Rol sin permiso | Iniciar sesión con el rol correcto |
| 404 / "Recurso no encontrado" | Ruta o registro inexistente | Verificar la URL o el registro |

### 14.3 Validaciones de formulario

- **Email:** formato válido (`usuario@dominio.com`).
- **Contraseña:** mínimo 6 caracteres.
- **Nombre:** mínimo 3 caracteres.
- **Motivo de cita:** entre 5 y 255 caracteres.
- **Fecha:** no puede ser pasada.
- **Hora fin:** debe ser mayor que hora inicio.

---

## 15. Solución de problemas frecuentes

### 15.1 La página tarda en cargar la primera vez
**Causa:** Render Free pone el servidor en reposo tras 15 minutos sin uso.  
**Solución:** Esperar entre 30 y 60 segundos y recargar la página.

### 15.2 No puedo iniciar sesión
**Causa:** Credenciales incorrectas o cuenta no registrada.  
**Solución:** Verificar correo y contraseña. Probar con una cuenta de prueba. Verificar que no haya espacios extra.

### 15.3 No veo franjas disponibles
**Causa:** El médico no tiene bloques de horario para ese día, o todas las franjas están ocupadas.  
**Solución:** Probar otra fecha u otro médico. El administrador/médico debe configurar horarios.

### 15.4 No me deja cancelar/reprogramar
**Causa:** Faltan menos de 2 horas para la cita.  
**Solución:** Esta es una regla de negocio. Contactar al administrador si es un caso especial.

### 15.5 Me redirige al login constantemente
**Causa:** Sesión expirada (JWT de 15 min) o almacenamiento local bloqueado.  
**Solución:** Iniciar sesión de nuevo. Verificar que el navegador permita `localStorage`.

### 15.6 Error al crear médico/especialidad
**Causa:** Datos inválidos, correo duplicado, o falta de permisos.  
**Solución:** Verificar que está logueado como administrador y que los campos cumplan las validaciones.

### 15.7 La página se ve mal en el celular
**Causa:** Cache del navegador o versión antigua.  
**Solución:** Actualizar la página (Ctrl+F5), limpiar caché, probar en otro navegador.

---

## 16. Recomendaciones de seguridad para el usuario

1. **No comparta su contraseña.** Cada usuario debe tener credenciales personales.
2. **Cierre sesión** al terminar, especialmente en computadores compartidos.
3. **Use contraseñas robustas** en entornos reales (mínimo 8 caracteres, combinación de letras, números y símbolos).
4. **No ingrese datos reales sensibles** en este entorno de demostración.
5. **Verifique la URL** antes de ingresar credenciales: debe ser `https://citas-medicas-v-0-0-1.onrender.com`.
6. **Reporte comportamientos anómalos** al administrador del sistema.

---

## 17. Glosario

| Término | Definición |
|---|---|
| **API** | Interfaz de programación de aplicaciones; canal por el que el frontend se comunica con el servidor. |
| **Cita** | Reserva de atención médica entre un paciente y un médico en una fecha y hora específicas. |
| **Disponibilidad** | Franjas de tiempo en que un médico puede atender citas. |
| **Franja horaria** | Intervalo de 30 minutos disponible para agendar. |
| **JWT** | JSON Web Token; mecanismo de autenticación usado por el sistema. |
| **MVP** | Producto Mínimo Viable; versión inicial con funcionalidades esenciales. |
| **Rol** | Tipo de usuario con permisos específicos: paciente, médico o administrador. |
| **Sesión** | Periodo en que el usuario está autenticado en el sistema. |
| **TiDB Cloud** | Base de datos MySQL compatible en la nube usada por el despliegue. |
| **Render** | Plataforma de hosting donde está desplegada la aplicación. |

---

## 18. Información de soporte y entrega

### 18.1 Datos del proyecto

- **Nombre del sistema:** MediCitas - Sistema de Citas Médicas
- **Versión:** 1.0.0 (MVP Web)
- **URL de producción:** https://citas-medicas-v-0-0-1.onrender.com
- **Repositorio:** https://github.com/YulCarrascal/Citas_medicas_v.0.0.1.git
- **Autor:** Yulevinso Carrascal
- **Fecha:** 28 de noviembre de 2026

### 18.2 Tecnologías utilizadas

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS (StyleX), JavaScript |
| Backend | Node.js, Express 4 |
| Base de datos | MySQL compatible (TiDB Cloud) |
| Autenticación | JWT (jsonwebtoken), bcryptjs |
| Despliegue | Render (Web Service) + TiDB Cloud |

### 18.3 Entregables

- Código fuente en repositorio GitHub.
- Manual de usuario (este documento).
- Guía de despliegue (`DESPLIEGUE.md`).
- Script de base de datos (`recursos/schema.sql`, `recursos/schema-tidb.sql`).
- Archivo `.env.example` con variables de entorno.

### 18.4 Observaciones finales

Este manual corresponde a la versión MVP web del sistema. Cualquier ampliación de funcionalidades (notificaciones, pagos, historia clínica, app móvil) requerirá actualización de este documento.

---

*Fin del documento.*