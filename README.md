# Happy Moments — Encuestas de satisfacción

Este proyecto está dividido en **dos aplicaciones Next.js completamente
separadas**, listas para desplegarse como dos proyectos distintos en Vercel:

- **`encuesta-cliente/`** — lo que responde el cliente después de su evento.
- **`panel-admin/`** — donde tú ves las estadísticas (protegido con contraseña).

Ambas comparten la misma base de datos en Supabase, pero se despliegan y
funcionan de forma independiente (dos dominios distintos, por ejemplo
`encuesta.happymoments.com` y `admin.happymoments.com`).

## 1. Crear la base de datos (Supabase)

1. Crea una cuenta gratis en [supabase.com](https://supabase.com) y un proyecto nuevo.
2. Ve a **SQL Editor** y pega el contenido de `supabase-schema.sql` (en la raíz
   de este proyecto). Ejecútalo — esto crea las tablas `contratos` y
   `respuestas` con las políticas de seguridad correctas, y agrega 3 contratos
   de ejemplo.
3. Corre también `supabase-migration-2.sql` (mismo lugar, **SQL Editor -> New
   query**) — agrega la fecha de respuesta, el contrato especial de pruebas
   `PRUEBA01`, la tabla de `configuracion`, y los permisos necesarios. Si ya
   habías corrido el primer script, este es seguro de correr encima, no borra
   nada.
3.1. Corre también `supabase-migration-3.sql` — agrega la columna `fuente`
   (de dónde llegó el cliente) a las respuestas, y `telefono` a los
   contratos. Necesaria para el Dashboard avanzado.
4. Ve a **Project Settings -> API** y copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ esta es secreta,
     solo se usa en `panel-admin`, nunca la pongas en el portal del cliente
     ni la subas a un repositorio público).

## 2. Configurar cada app localmente (opcional, para probar antes de publicar)

En cada carpeta (`encuesta-cliente` y `panel-admin`):

```bash
cp .env.example .env.local
# llena las variables en .env.local
npm install
npm run dev
```

`encuesta-cliente` corre en `http://localhost:3000`.
`panel-admin` corre también en `http://localhost:3000` (ábrelo en otra
terminal con otro puerto: `npm run dev -- -p 3001`).

Si no configuras las variables de entorno, ambas apps funcionan en **modo
demo** con datos simulados, para que puedas ver el diseño sin necesidad de
Supabase.

## 3. Publicar en Vercel (dos proyectos separados)

Sube esta carpeta a un repositorio de GitHub (puede ser un solo repo con las
dos carpetas adentro). Luego, en Vercel:

**Proyecto 1 — Portal del cliente**
1. "Add New Project" → importa el repositorio.
2. En "Root Directory" selecciona `encuesta-cliente`.
3. Agrega las variables de entorno de `encuesta-cliente/.env.example`.
4. Deploy.

**Proyecto 2 — Panel de administración**
1. "Add New Project" → importa el mismo repositorio otra vez.
2. En "Root Directory" selecciona `panel-admin`.
3. Agrega las variables de entorno de `panel-admin/.env.example`, incluyendo
   una `ADMIN_PASSWORD` que tú elijas y un `ADMIN_SECRET` (cualquier texto
   largo aleatorio).
4. Deploy.

Cada proyecto te dará su propia URL de Vercel (o puedes conectarle un dominio
propio en Project Settings -> Domains).

## 4. Probar el flujo completo

- Entra al portal del cliente y responde con el contrato `HM-2026-000123`
  (queda marcado como respondido), o con `PRUEBA01` (contrato especial que
  puedes usar todas las veces que quieras para hacer pruebas — nunca se marca
  como respondido, pero sus respuestas sí se guardan y las puedes borrar desde
  el panel).
- Entra al panel admin con la contraseña que pusiste en `ADMIN_PASSWORD` y
  verás esa respuesta reflejada en las estadísticas.

## Módulos del panel de administración

- **Dashboard** — panel de análisis completo: filtros combinables (periodo,
  tipo de evento, servicio, fuente, búsqueda de cliente), KPIs con
  comparación vs. el periodo anterior, gráfica por cada pregunta de la
  encuesta, rankings de servicios/eventos/fuentes con evolución, análisis de
  satisfacción, y alertas de clientes insatisfechos.
- **Encuestas** — busca por contrato, filtra por mes, revisa el detalle
  completo de cada respuesta, elimínala (el contrato vuelve a "Pendiente") o
  exporta todo a CSV.
- **Contratos** — crea, edita, elimina y busca contratos (por código,
  cliente o teléfono); marca uno como "contrato de pruebas".
- **Configuración** — cambia el nombre de la empresa, logotipo, colores,
  datos de contacto, mensajes de bienvenida/agradecimiento, y si se pide
  confirmación antes de enviar la encuesta.

## Limitaciones conocidas del Dashboard (datos que no existían antes)

- **Fuente del cliente**: se agregó como pregunta nueva en la encuesta y
  columna nueva en la base de datos. Las respuestas guardadas *antes* de
  correr `supabase-migration-3.sql` no tienen este dato — aparecerán como
  "No especificado" y no se cuentan para el KPI de "fuente más efectiva".
  Con el tiempo, según se acumulen respuestas nuevas, esta estadística será
  cada vez más representativa.
- **Clientes recurrentes**: se calcula agrupando contratos por el nombre de
  cliente (no existe todavía un ID de cliente único en el sistema), así que
  es una aproximación — dos clientes distintos con el mismo nombre contarían
  como uno solo, y errores de tipeo en el nombre pueden evitar que se
  detecten como el mismo cliente.
- **"Decoración" y "experiencia general"** como preguntas independientes de
  satisfacción no existen — actualmente la encuesta solo mide Atención,
  Puntualidad, Calidad del servicio y Presentación del personal. Si quieres
  medirlas por separado, puedo agregarlas como preguntas nuevas.
- Las gráficas y estadísticas se calculan en el navegador a partir de todas
  las respuestas cargadas (no hay funciones agregadas en la base de datos).
  Para el volumen de datos de un negocio como este es más que suficiente;
  si en el futuro acumulas miles de respuestas, se puede optimizar moviendo
  estos cálculos a consultas agregadas en Supabase.

## Qué falta para una versión 100% de producción

Esta base ya cubre contratos, encuestas, configuración y estadísticas
completas. Si más adelante quieres seguir acercándola a la especificación
completa que compartiste (importar contratos por CSV/Excel, código QR por
contrato, envío automático por WhatsApp/correo, modo oscuro, PWA, respaldos
automáticos, roles y permisos múltiples, exportar a PDF además de CSV), son
mejoras que se agregan de forma incremental sobre esta misma base — te
recomiendo ir pidiéndolas una por una para poder probarlas bien en cada paso.

## Cómo actualizar tu sitio ya publicado

1. En tu repositorio de GitHub, reemplaza las carpetas `encuesta-cliente` y
   `panel-admin` completas con las de este nuevo .zip (borra las viejas y
   sube las nuevas), y agrega también `supabase-migration-2.sql` y
   `supabase-migration-3.sql`.
2. Corre `supabase-migration-2.sql` y luego `supabase-migration-3.sql` en el
   **SQL Editor** de tu proyecto de Supabase (en ese orden).
3. Vercel va a volver a publicar automáticamente ambos proyectos en cuanto
   detecte los cambios en GitHub (puede tardar 1-2 minutos). Si no se
   actualiza solo, entra a cada proyecto en Vercel -> pestaña
   **Deployments** -> **Redeploy**.
