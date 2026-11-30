# ⚖️ Dikeo

**Conoce. Actúa. Participa.** · 🌐 [dikeo.vercel.app](https://dikeo.vercel.app)

Plataforma para que jóvenes en México entiendan sus derechos, sepan quién los gobierna y a quién acudir, y participen en su comunidad. Alineada al **ODS 16: Paz, Justicia e Instituciones Sólidas**.

> El nombre viene de **Diké** (Δίκη), la personificación de la justicia en la mitología griega. Antes el proyecto se llamaba *Alza la Voz*; los folios viejos (`ALV-…`) siguen funcionando y los nuevos usan `DKO-…`.

| Módulo | Qué hace | Línea del ODS 16 |
|---|---|---|
| 🗣️ **Orientador** | Cuentas lo que pasó (texto o voz) → derecho involucrado, artículo, institución, pasos y borrador en PDF | Acceso a la justicia |
| 📮 **Buzón ciudadano** | Reportes anónimos con folio, QR y seguimiento; panel admin | Denuncias de corrupción y transparencia |
| 🎮 **Juegos** | Minijuegos con XP e insignias | Educación en derechos y resolución de conflictos |
| 🗺️ **Mapa 3D de tu comunidad** | Estado → municipio en 3D: tus diputados federales (datos oficiales) y la red de apoyo | Transparencia · Red para la construcción de paz |

---

## 🗺️ Datos del mapa 3D

Todo es **estático** (en `public/`), así que el mapa funciona sin Supabase. Fuentes oficiales, con fecha de consulta visible en la app:

| Archivo | Qué contiene | Fuente | Cómo regenerarlo |
|---|---|---|---|
| `public/data/diputados.json` | Los 500 diputados de la LXVI Legislatura: partido, distrito/circunscripción, curul, correo institucional, suplente, comisiones | [SITL, Cámara de Diputados](https://sitl.diputados.gob.mx/LXVI_leg/) | `node scripts/importar-diputados.mjs` |
| `public/data/municipio-distritos.json` | Qué distrito(s) federal(es) cubre cada municipio | INE, distritación 2023 (vía [emagar/mxDistritos](https://github.com/emagar/mxDistritos)) | `node scripts/generar-municipio-distritos.mjs <csv>` |
| `public/geo/estados.json`, `public/geo/municipios/<cve>.json` | Límites de estados y de los 2,475 municipios (simplificados) | CONABIO 2023 (vía [PhantomInsights/mexico-geojson](https://github.com/PhantomInsights/mexico-geojson)) | `mapshaper` (dev dependency) |
| `public/data/municipio-distritos-locales.json` | Distrito(s) **local(es)** y federal(es) de cada municipio, en los 32 estados | [INE · Conteos Censales 2024](https://ine.mx/transparencia/datos-abiertos/visualizacion-datos/conteos-censales-participacion/) (marco DERFE 2023) | `node scripts/generar-distritos-locales.mjs <carpeta CSV>` |
| `public/data/diputados-locales.json` | Diputados locales de los congresos estatales, con estado de verificación por estado | [Cámara de Diputados · SEDIA](https://www.diputados.gob.mx/sedia/biblio/archivo/edos/index.htm) | `node scripts/importar-diputados-locales.mjs` |
| `public/data/gobernadores.json` | Gobernantes en funciones: partido, periodo y cargos previos | [Wikipedia](https://es.wikipedia.org/wiki/Anexo:Gobernantes_de_las_entidades_federativas_de_M%C3%A9xico) (fuente secundaria) | `node scripts/importar-gobernadores.mjs` |
| `public/data/ayuntamientos.json` | Sitio web de cada ayuntamiento y periodo/elección **estimados** | [INAFED](https://www.datos.gob.mx/dataset/presidentas_presidentes_municipales) (sus nombres están vencidos y **no** se usan) | `node scripts/generar-ayuntamientos.mjs <csv>` |
| `public/data/presidentes-municipales.json` | Presidencias municipales y alcaldías **capturadas a mano** con fuente oficial | Sitios de ayuntamientos / institutos electorales | Editar el JSON (ver `instrucciones` dentro) |
| `public/data/presidencia.json` | Presidencia de la República (nivel federal) | [gob.mx/presidencia](https://www.gob.mx/presidencia) | Editar el JSON |
| `public/data/contendientes.json` | **Rumbo a la elección** por cargo: candidaturas oficiales y aspirantes | Captura del equipo, con fuente por persona | Editar el JSON (ver `reglas` dentro) |

**Quién gobierna:** el panel muestra la cadena Federal (Presidencia) → Estatal (gubernatura o Jefatura de Gobierno) → Municipal (presidencia municipal o alcaldía en CDMX), y abajo las diputaciones.

**Estatus electoral:** cada cargo muestra *En funciones (cuándo deja el cargo)*, *Próxima elección* (primer domingo de junio del año en que termina el periodo) y *Rumbo a la elección*:
- **Candidaturas oficiales:** solo cuando el INE o el instituto electoral local aprueba el registro.
- **Aspirantes (no oficial):** mientras no haya candidaturas, quienes buscan la candidatura en procesos internos, cada uno con su fuente y fecha, marcados como no oficiales. Capturar a todos los partidos que tengan fuente pública.

**Qué falta capturar:** congresos de Nuevo León, Tamaulipas, Yucatán, Baja California Sur, Chihuahua y CDMX (sin datos vigentes en SEDIA), algunos distritos sueltos en 7 estados y los nombres de las presidencias municipales (solo está Tulancingo).

> **¿Por qué no hay nivel "localidad"?** Los diputados federales se eligen por **distrito electoral**, no por localidad. Con estado + municipio ya se sabe el distrito; cuando un municipio tiene varios distritos, la app lo avisa y explica que el tuyo depende de la sección de tu credencial del INE.

---

## 🚀 Arranque rápido (hora 0)

### 1. Frontend
```bash
npm install
cp .env.example .env.local   # y pega la URL y la anon key de Supabase
npm run dev                  # http://localhost:5173
```

### 2. Supabase (lo hace UNA persona: el líder técnico)
1. Crear el proyecto en [supabase.com](https://supabase.com).
2. **SQL Editor** → pegar y ejecutar `supabase/migrations/20261130000000_init.sql`.
3. **SQL Editor** → pegar y ejecutar `supabase/seed.sql`.
4. Compartir la URL y la anon key con el equipo (Project Settings → API).

### 3. Edge Functions (IA con Groq)
```bash
npx supabase login
npx supabase init                       # si pregunta, no sobrescribir la carpeta supabase/
npx supabase link --project-ref TU_PROJECT_REF
npx supabase secrets set GROQ_API_KEY=gsk_...
npx supabase functions deploy orientador --no-verify-jwt
npx supabase functions deploy transcribir --no-verify-jwt
npx supabase functions deploy mediador --no-verify-jwt
```
> La key de Groq **solo** vive en los secretos de Supabase. Nunca en `.env.local` ni en el código.

### 4. Hacer admin a alguien
Regístrate en la app y luego, en el SQL Editor:
```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'tu@correo.com');
```

### 5. Deploy
Conectar el repo en [Vercel](https://vercel.com), agregar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Environment Variables, y desplegar. `vercel.json` ya resuelve las rutas de React Router.

---

## 🗂️ Estructura

```
src/
├── App.jsx                  # rutas
├── components/
│   ├── ui/                  # Button, Card, Badge, Field, PageHeader, DemoTag... (USAR ESTOS)
│   ├── layout/              # AppLayout (barra superior + nav móvil), RequireRole
│   └── CrisisBanner.jsx     # protocolo de crisis (911, 089, Línea de la Vida)
├── config/
│   ├── constants.js         # categorías, estados, estados de México
│   └── emergencia.js        # líneas de ayuda y aviso legal
├── context/AuthProvider.jsx # sesión, perfil, rol, XP → useAuth()
├── hooks/                   # useVoiceRecorder, useSpeech
├── lib/supabase.js          # cliente + callFunction()
├── pages/                   # Home, 404
└── features/
    ├── orientador/   👥 Pareja A
    ├── buzon/        👥 Pareja B
    ├── admin/        👥 Pareja B
    ├── juegos/       👥 Pareja C
    │   ├── catalogo.js      # registro de juegos e insignias
    │   └── games/<id>/      # un juego por carpeta
    ├── mapa/         👥 Pareja D
    └── auth/

supabase/
├── migrations/              # esquema, RLS, RPCs, storage
├── seed.sql                 # artículos, instituciones y reportes demo
└── functions/
    ├── _shared/             # cors.ts, groq.ts
    ├── orientador/          # 👥 Pareja A
    ├── transcribir/         # 👥 Pareja A
    └── mediador/            # 👥 Pareja C (extra)

docs/contratos.md            # formatos de entrada/salida entre front y back
```

---

## 👥 Reparto por parejas

### Pareja A · Orientador IA
**Archivos:** `src/features/orientador/`, `supabase/functions/orientador|transcribir/`
- [ ] Desplegar funciones y probar con los 3 ejemplos de la pantalla
- [ ] Ajustar el prompt (tono, longitud, calidad de los pasos y del borrador)
- [ ] Probar el protocolo de crisis con frases de riesgo
- [ ] Probar la entrada por voz en celular
- [ ] Extra: mostrar mensaje amable si la IA tarda o falla

### Pareja B · Buzón + Admin
**Archivos:** `src/features/buzon/`, `src/features/admin/`
- [ ] Probar reporte anónimo → folio → QR → consulta de estado
- [ ] Probar subida de fotos (comprobar que no llevan GPS)
- [ ] Panel admin: filtros, cambio de estado, ver evidencia
- [ ] Extra: elegir institución al canalizar (`p_institucion_id`)
- [ ] Extra: captcha con Cloudflare Turnstile para frenar spam

### Pareja C · Juegos
**Archivos:** `src/features/juegos/`, `supabase/functions/mediador/`
- [x] Derecho o Chueco (funciona, se puede ampliar con más tarjetas)
- [x] ¿Qué harías tú? (funciona, se pueden agregar historias)
- [ ] ¿A quién acudo? (base con arrastrar y soltar; pulir y quitar "En construcción")
- [ ] Modo Mediador (extra con IA)
- [ ] Mostrar insignias ganadas

### Pareja D · Mapa + Datos + Pitch
**Archivos:** `src/features/mapa/`, `supabase/seed.sql`, `src/config/emergencia.js`
- [ ] **Verificar cada artículo legal** del seed contra su fuente oficial (`verificado = true`)
- [ ] Reemplazar las instituciones de ejemplo con datos reales de su estado
- [ ] Confirmar los teléfonos de emergencia
- [ ] Presentación, guion de la demo y video de respaldo

### Líder técnico (de cualquier pareja)
- Dueño del esquema SQL: cualquier cambio va en una **migración nueva**
- Revisa y hace merge a `main`; despliega en Vercel

---

## 👋 Para el equipo: correrlo en tu computadora

**Necesitas:** [Node.js](https://nodejs.org) 20 o más nuevo y [Git](https://git-scm.com). Y que el dueño del repo te agregue como colaborador (GitHub → Settings → Collaborators).

```powershell
git clone https://github.com/KFPympex/hackaton_2026_alza_la_voz.git
cd hackaton_2026_alza_la_voz
npm install
Copy-Item .env.example .env.local
```

Abre `.env.local` y pega los dos valores que comparte el líder técnico:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```
> Solo la clave **publishable**. Nunca la `sb_secret_` ni la de Groq.

```powershell
npm run dev
```
Abre http://localhost:5173. Si ves la franja naranja de "Supabase no configurado", revisa `.env.local` y reinicia `npm run dev`.

## 🌿 Trabajar en tu rama

**Una sola vez** (una persona por pareja crea la rama; la otra solo la descarga):
```powershell
git checkout -b orientador          # o buzon, juegos, mapa
git push -u origin orientador
```
La otra persona de la pareja:
```powershell
git fetch
git checkout orientador
```

**Durante el día:**
```powershell
git pull                            # antes de empezar: trae lo de tu pareja
git add .
git commit -m "orientador: agrega botón de PDF"
git push
```

**Traer lo nuevo de `main`** (después de cada integración):
```powershell
git pull origin main
```

**Integrar a `main`:** en GitHub, abrir un **Pull Request** de tu rama hacia `main`. El líder técnico lo revisa y lo une.

### Reglas
- Rama por pareja: `orientador`, `buzon`, `juegos`, `mapa`
- Merge a `main` al menos en las horas **8, 15 y 20**
- Nadie toca la carpeta de otra pareja sin avisar
- Los cambios a `src/components/ui`, `src/config` o `supabase/migrations` se avisan en el chat del equipo
- Nunca subas `.env.local` (git ya lo ignora; no lo fuerces)

## ⏱️ Cronograma (24 h)
| Hora | Qué pasa |
|---|---|
| 0–1 | Supabase listo, todos con `npm run dev` funcionando |
| 1–8 | Cada pareja construye su parte |
| **8** | 🔁 Integración 1: todo en `main` y desplegado |
| 8–15 | Completar funciones; turnos para dormir |
| **15** | 🔒 Congelamiento: ya no entran funciones nuevas |
| 15–20 | Pulir, datos de demo, probar la historia de Diego completa |
| 20–22 | Ensayo del pitch y video de respaldo |
| 22–24 | Margen; solo correcciones críticas |

## 🎬 Historia de la demo
1. **Diego, 17 años**, le cuenta por voz al orientador que un policía le pidió "mordida".
2. Recibe su **ruta de acción** con artículo, institución, pasos y borrador, y la descarga en PDF.
3. Toca "Reportarlo en el buzón", envía un reporte anónimo y recibe **folio + QR**.
4. En el **panel admin** el reporte pasa a "Canalizado" y Diego lo ve en su seguimiento.
5. Juega **Derecho o Chueco**, gana XP y su primera insignia.

## 🔒 Privacidad y seguridad
- RLS en todas las tablas; reportes solo mediante RPC
- El seguimiento público nunca muestra descripción ni contacto
- Fotos sin metadatos GPS, en bucket privado con URLs firmadas temporales
- La IA solo cita artículos e instituciones de la BD (IDs validados en el servidor)
- Protocolo de crisis ante señales de riesgo
- XP con límite por partida en el servidor
- Bitácora de cambios administrativos (`admin_audit_log`)

> ⚠️ Las Edge Functions se despliegan con `--no-verify-jwt` para simplificar el hackathon. Antes de producción: agregar rate limiting y captcha.

## 🧰 Stack
React 19 · Vite · Tailwind CSS 4 · React Router · TanStack Query · React Hook Form + Zod · Motion · dnd-kit · Leaflet + OpenStreetMap · Supabase (Postgres, Auth, Storage, Edge Functions) · Groq (gpt-oss + Whisper) · Vercel
