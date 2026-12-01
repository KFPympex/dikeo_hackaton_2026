# DIKEO · Misiones por la paz

**Aprende, juega y construye la paz.** · [dikeo.vercel.app](https://dikeo.vercel.app)

PWA para **niñas, niños y adolescentes de 6 a 17 años**: recorren una ciudad en 3D junto a DIKEO, completan misiones y aprenden sus derechos, a pedir ayuda y a resolver conflictos sin violencia. Alineada al **ODS 16: Paz, Justicia e Instituciones Sólidas**.

> El nombre viene de **Diké** (Δίκη), la justicia en la mitología griega.

| Pantalla | Qué hace |
|---|---|
| **Inicio** | Saludo de DIKEO, nivel y XP, la misión que sigue, zonas, insignias, consejo del día y ayuda (911 / 089) |
| **Misiones** | Ciudad 3D con 5 zonas: Justicia, Denuncias, Prevención, Paz y Educación. DIKEO camina hasta cada zona que se desbloquea |
| **Misión** | Juegos y quizzes con estrellas y XP |
| **Logros** | Nivel, medallas de zona, insignias y el resultado de cada misión |

> La versión anterior (orientador IA, buzón ciudadano, mapa de representantes) se eliminó. Si algún día se necesita, está en el historial de git (commit `548afd1` y anteriores).

## Administración (`/admin`)

Solo para cuentas con rol **admin** (la base de datos lo revisa en cada consulta; el botón *Admin* aparece en la barra superior).

- **Resumen:** cuentas registradas, activas en 7 días, partidas, misiones aprobadas, registros por día, edades, avance por lección y misiones más jugadas.
- **Usuarios:** buscar y filtrar (rol, edad, estado), exportar a CSV, **registrar cuentas** (con correo o con *nombre de usuario* para quien no tiene correo) y abrir cada cuenta para editar apodo, edad, rol, pausarla o eliminarla, y ver su avance por misión.
- **Bitácora:** cada registro, edición o baja queda anotado con quién lo hizo.
- **Base de datos:** `zonas` → `misiones` → `game_progress` (con `porcentaje` y `aprobada` calculados), `profiles` (rol `estudiante | docente | admin`, `activo`, consentimiento de la persona adulta, último acceso), la vista `progreso_mejor` y `admin_bitacora`.
- **Registro en la app:** 3 pasos (edad y apodo → correo y contraseña → aviso y consentimiento de una persona adulta). Se puede entrar con correo o con el nombre de usuario que dio la escuela.

---

## Mapa de Misiones

- **Progreso real:** cada misión es un juego del catálogo. Con sesión se guarda en `game_progress` (Supabase, la misma tabla que da XP); como invitado se guarda en el dispositivo y se sube a la cuenta al iniciar sesión.
- **Explorar:** DIKEO se mueve con **WASD / flechas** (Shift corre, Espacio salta, E entra a la zona) o con el **joystick** en celular (botón del control). Choca con edificios, cruza el río por los puentes y la cámara lo sigue.
- **Lecciones:** cada zona empieza con **teoría en tarjetas informativas** (`games/teoria`), sigue con preguntas y práctica **en orden** y termina con el **juego de la lección**, que desbloquea la zona siguiente.
  - Zona 1 · Decisiones Responsables → teoría, preguntas, Correcto o Incorrecto, respuestas escritas y *Camino Consciente* (`games/toma-de-decisiones`).
  - Zona 2 · Derechos y Desigualdad → teoría, preguntas, sopa de letras (`games/sopa-de-letras`), respuestas escritas y *Villa Dignidad* (`games/villa-dignidad`).
  - Zona 3 · Decisiones Aplicadas → teoría, emparejar cartas (`games/emparejar`), test, respuestas escritas y *Sala de justicia* (`games/sala-de-justicia`, PixiJS + Matter.js).
  - Zona 4 · Acciones Cívicas → teoría, crucigrama (`games/crucigrama`), completar espacios (`games/abiertas`) y *¡Reto Cívico Relámpago!* (`games/reto-civico`, port del juego original en pygame).
  - Zona 5 → espacio reservado para su juego (`juego: null` en `zonas.js`).
- **Preguntas para escribir** (`games/abiertas`): completar espacios (se revisan sin acentos ni mayúsculas) y respuestas abiertas que revisa la IA (`evaluar_respuesta`); sin IA se acepta con 3 palabras o más y se muestra un ejemplo.
- **Edad e IA:** se elige la edad (6 a 17) al registrarse o la primera vez que se abre la app. La Edge Function `dikeo-ia` reescribe las preguntas de los quizzes con palabras para esa edad (mismos datos y misma respuesta correcta) y responde dudas en "Pregúntale a DIKEO". Sin IA, la app usa las preguntas originales.
- **Reglas:** una misión cuenta con ≥ 60 % de aciertos; la zona siguiente se desbloquea al completar las misiones obligatorias de la anterior (Modo Mediador es bonus).
- **Modelos 3D:** hechos con geometría simple de three.js (pocos polígonos, sin descargas). Si el equipo hace modelos en Blender, expórtenlos como `.glb` en `public/models/` y cárguenlos con `useGLTF` de drei en `escena/Edificios.jsx` o `escena/Dikeo3D.jsx`.
- **Colores de DIKEO:** en `components/DikeoAvatar.jsx` (`COLORES_DIKEO`), compartidos por el 2D y el 3D.
- **Rendimiento:** resolución adaptable, sombras solo en equipos capaces, la animación se pausa si nadie toca la pantalla, y hay vista 2D si no hay WebGL.

---

## Arranque rápido (hora 0)

### 1. Frontend
```bash
npm install
cp .env.example .env.local   # y pega la URL y la anon key de Supabase
npm run dev                  # http://localhost:5173
```

### 2. Supabase (lo hace UNA persona: el líder técnico)
1. Crear el proyecto en [supabase.com](https://supabase.com).
2. **SQL Editor** → pegar y ejecutar `supabase/migrations/20261130000000_init.sql`.
3. **SQL Editor** → pegar y ejecutar `supabase/migrations/20261202000000_limpieza_dikeo.sql` (deja solo `profiles` y `game_progress`).
4. **SQL Editor** → pegar y ejecutar `supabase/migrations/20261204000000_estructura_admin.sql` (zonas, misiones, roles, bitácora y funciones del panel; ya incluye la edad, así que `20261203000000_edad.sql` es opcional).
5. **Primer administrador:** crear la cuenta en la app y luego, en el SQL Editor (con tu correo):
   `update public.profiles set rol = 'admin' where id = (select id from auth.users where email = 'tu@correo.com');`
6. Compartir la URL y la anon key con el equipo (Project Settings → API).

### 3. Edge Function (IA con Groq, opcional)
```bash
npx supabase login
npx supabase init                       # si pregunta, no sobrescribir la carpeta supabase/
npx supabase link --project-ref TU_PROJECT_REF
npx supabase secrets set GROQ_API_KEY=gsk_...
npx supabase functions deploy dikeo-ia --no-verify-jwt   # preguntas por edad y "Pregúntale a DIKEO"
npx supabase functions deploy mediador --no-verify-jwt   # solo la usa la misión bonus "Modo Mediador"
npx supabase functions deploy admin-usuarios --no-verify-jwt   # registrar y eliminar cuentas desde /admin
```
> La key de Groq **solo** vive en los secretos de Supabase. Nunca en `.env.local` ni en el código.

### 4. Deploy
Conectar el repo en [Vercel](https://vercel.com), agregar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Environment Variables, y desplegar. `vercel.json` ya resuelve las rutas de React Router.

---

## Estructura

```
src/
├── App.jsx                  # rutas: /, /misiones, /juegos/:id, /logros, /login
├── components/
│   ├── ui/                  # Button, Card, Badge, PageHeader, Mascota, Logo... (USAR ESTOS)
│   └── layout/              # AppLayout (barra superior, navegación y ayuda 911/089)
├── context/AuthProvider.jsx # sesión, perfil y XP → useAuth()
├── lib/supabase.js          # cliente + callFunction()
├── pages/                   # Inicio (tu progreso) y 404
└── features/
    ├── misiones/            # Mapa de Misiones (3D con React Three Fiber)
    │   ├── zonas.js         # las 5 zonas, sus misiones, el camino y los niveles
    │   ├── progreso.js      # estado de cada zona (Supabase o este dispositivo)
    │   ├── LogrosPage.jsx   # nivel, medallas, insignias y estrellas
    │   ├── escena/          # ciudad, edificios, DIKEO 3D y cámara
    │   └── components/      # panel de zona, vista 2D accesible, DIKEO en SVG
    ├── juegos/              # las misiones
    │   ├── catalogo.js      # registro de juegos, quizzes e insignias
    │   └── games/<id>/      # un juego por carpeta (games/quiz = preguntas de cada zona)
    └── auth/                # guardar progreso con una cuenta

public/img/                  # DIKEO ilustrado (principal, saluda, curioso, duerme)

supabase/
├── migrations/              # profiles, game_progress y registrar_partida (suma XP)
├── seed.sql                 # (vacío: el progreso se crea al jugar)
└── functions/
    ├── _shared/             # cors.ts, groq.ts
    └── mediador/            # IA de la misión bonus "Modo Mediador"

docs/contratos.md            # formatos de entrada/salida entre front y back
```

---

## Reparto por parejas

### Pareja A · Mapa 3D
**Archivos:** `src/features/misiones/escena/`
- [ ] Pulir edificios y la ciudad (o cambiarlos por modelos `.glb` de Blender)
- [ ] Más animaciones de DIKEO (celebrar, saludar al tocarlo)
- [ ] Probar en celulares de gama baja

### Pareja B · Misiones y contenido
**Archivos:** `src/features/juegos/`, `src/features/juegos/games/quiz/bancos.js`
- [ ] Revisar las preguntas con lenguaje para 6 a 17 años
- [ ] Pulir ¿A quién acudo? (arrastrar y soltar)
- [ ] Agregar más misiones por zona

### Pareja C · Diseño y experiencia
**Archivos:** `src/pages/`, `src/components/`, `src/features/misiones/LogrosPage.jsx`
- [ ] Sonidos y vibración al ganar estrellas
- [ ] Revisar accesibilidad (contraste, tamaños, vista 2D)
- [ ] Instalar la PWA en celulares y probarla sin internet

### Pareja D · Datos legales + Pitch
- [ ] **Verificar cada dato legal** de los quizzes contra su fuente oficial
- [ ] Confirmar los teléfonos de ayuda (911, 089)
- [ ] Presentación, guion de la demo y video de respaldo

### Líder técnico (de cualquier pareja)
- Dueño del esquema SQL: cualquier cambio va en una **migración nueva**
- Revisa y hace merge a `main`; despliega en Vercel

---

## Para el equipo: correrlo en tu computadora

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

## Trabajar en tu rama

**Una sola vez** (una persona por pareja crea la rama; la otra solo la descarga):
```powershell
git checkout -b mapa3d              # o contenido, diseno, pitch
git push -u origin mapa3d
```
La otra persona de la pareja:
```powershell
git fetch
git checkout mapa3d
```

**Durante el día:**
```powershell
git pull                            # antes de empezar: trae lo de tu pareja
git add .
git commit -m "mapa3d: agrega fuente en la plaza"
git push
```

**Traer lo nuevo de `main`** (después de cada integración):
```powershell
git pull origin main
```

**Integrar a `main`:** en GitHub, abrir un **Pull Request** de tu rama hacia `main`. El líder técnico lo revisa y lo une.

### Reglas
- Rama por pareja: `mapa3d`, `contenido`, `diseno`, `pitch`
- Merge a `main` al menos en las horas **8, 15 y 20**
- Nadie toca la carpeta de otra pareja sin avisar
- Los cambios a `src/components/ui`, `src/features/misiones/zonas.js` o `supabase/migrations` se avisan en el chat del equipo
- Nunca subas `.env.local` (git ya lo ignora; no lo fuerces)

## Cronograma (24 h)
| Hora | Qué pasa |
|---|---|
| 0–1 | Supabase listo, todos con `npm run dev` funcionando |
| 1–8 | Cada pareja construye su parte |
| **8** | Integración 1: todo en `main` y desplegado |
| 8–15 | Completar funciones; turnos para dormir |
| **15** | Congelamiento: ya no entran funciones nuevas |
| 15–20 | Pulir, datos de demo, probar la historia de Sofía completa |
| 20–22 | Ensayo del pitch y video de respaldo |
| 22–24 | Margen; solo correcciones críticas |

## Historia de la demo
1. **Sofía, 10 años**, abre DIKEO en el celular (instalado como app) y DIKEO la saluda.
2. Toca «¡Empezar aventura!» y la cámara vuela al **Palacio de Justicia**.
3. Completa el quiz: gana **3 estrellas**, XP y su primera insignia.
4. Vuelve al mapa: la zona se pone en dorado y **DIKEO camina** hasta el Centro de Orientación.
5. En **Logros** ve su nivel y su primera medalla; en Inicio, el consejo del día y a quién llamar si necesita ayuda.

## Privacidad y seguridad
- Se puede jugar **sin cuenta**: el progreso se queda en el dispositivo
- No se pide nombre real (solo un apodo) y se sugiere ayuda de una persona adulta para crear cuenta
- RLS en todas las tablas; el XP se suma en el servidor con límite por partida
- Ayuda siempre visible: 911 y 089 (denuncia anónima)

> La función `mediador` se despliega con `--no-verify-jwt` para simplificar el hackathon. Antes de producción: agregar rate limiting.

## Stack
React 19 · Vite · PWA (vite-plugin-pwa) · Tailwind CSS 4 · React Router · TanStack Query · Motion · dnd-kit · Three.js + React Three Fiber + drei · Supabase (Postgres, Auth, Edge Functions) · Groq (gpt-oss) · Vercel
