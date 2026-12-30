# Minoa

> Notas simples y organizadas.

Organiza tus ideas sin distracciones: notas, etiquetas, favoritos, archivo y papelera en una interfaz limpia y adaptable a cualquier dispositivo.

![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3.0-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3.3-06B6D4?logo=tailwindcss&logoColor=white)
![HeroUI](https://img.shields.io/badge/HeroUI-3.2.7-7C3AED)
![Tiptap](https://img.shields.io/badge/Tiptap-3.34.0-000000)
![Zustand](https://img.shields.io/badge/Zustand-5.1.0-764ABC)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)

---

## Capturas

### Escritorio — lista de notas

![Escritorio — lista de notas](docs/screenshots/01-escritorio.png)

### Información de la nota y etiquetas

![Información de la nota y etiquetas](docs/screenshots/02-info-y-etiquetas.png)

### Móvil

| Lista de notas | Editor |
| --- | --- |
| ![Móvil — lista de notas](docs/screenshots/03-movil-lista.png) | ![Móvil — editor](docs/screenshots/04-movil-editor.png) |

## Características

- **Vistas del sistema:** Todas las notas, Favoritas, Archivadas y Papelera, además de vistas personalizadas por etiqueta.
- **Etiquetas:** crea, renombra y elimina etiquetas, y asígnalas a cada nota.
- **Editor enriquecido:** título y contenido con TipTap, autoguardado y actualizaciones optimistas con avisos de estado y deshacer en errores.
- **Búsqueda y ordenación:** filtrado instantáneo y 6 criterios de orden (título y fechas de creación/modificación, ascendente o descendente).
- **Ciclo de vida completo:** crear, archivar, restaurar, vaciar la papelera y eliminar definitivamente.
- **Tema:** claro, oscuro o seguido del sistema (`next-themes`).
- **Responsive:** layout de tres columnas en escritorio (≥ 768 px) y vista única con Drawer lateral en móvil (< 768 px, hasta 320 px).
- **Autenticación:** registro e inicio de sesión con Supabase y sesiones SSR basadas en cookies, más acceso rápido a una cuenta demo.

## Stack

| Tecnología   | Versión                                                | Uso                                                           |
| ------------ | ------------------------------------------------------ | ------------------------------------------------------------- |
| Next.js      | 16.4.6                                                 | App Router, Turbopack, Cache Components y Partial Prefetching |
| React        | 19.3.0                                                 | Interfaz                                                      |
| TypeScript   | ^5                                                     | Tipado estático                                               |
| Tailwind CSS | 4.3.3                                                  | Estilos y responsive (`max-md:`)                              |
| HeroUI       | ^3.2.7                                                 | Componentes y sistema de temas                                |
| Tiptap       | ^3.34.0                                                | Editor de notas                                               |
| Zustand      | ^5.1.0                                                 | Estado de la aplicación y capa optimista                      |
| next-themes  | ^0.4.6                                                 | Tema claro/oscuro/sistema                                     |
| date-fns     | ^4.4.0                                                 | Formato de fechas                                             |
| lucide-react | ^1.76.0                                                | Iconografía                                                   |
| Supabase     | @supabase/ssr ^0.12.7 · @supabase/supabase-js ^2.120.1 | Auth, base de datos y sesiones SSR                            |
| ESLint       | ^9                                                     | Linting (`eslint-config-next`)                                |
| Supabase CLI | ^3.7.0                                                 | Migraciones y entorno local                                   |

## Arquitectura

El flujo de datos es unidireccional:

```text
UI (components/) → Store Zustand (store/note.ts) → Gateways (gateways/) → Servicios (services/) → Repositorios (repositories/)
```

`repositories/index.ts` selecciona el origen de datos con `NEXT_PUBLIC_DATA_SOURCE`:

- `mock`: repositorios en memoria con datos de ejemplo (`repositories/mock/`), sin necesidad de backend.
- `supabase`: repositorios conectados a Postgres y Auth (`repositories/supabase/`), con sesiones gestionadas por `@supabase/ssr` en `utils/supabase/proxy.ts` y `utils/supabase/server.ts`.

El esquema y los datos semilla viven en `supabase/migrations/`:

| Migración                              | Contenido                                                                                   |
| -------------------------------------- | ------------------------------------------------------------------------------------------- |
| `20260418183000_init_schema.sql`       | Tablas de notas, etiquetas y perfiles, relaciones y políticas RLS                           |
| `20260418183010_seed_mock_data.sql`    | Datos iniciales de ejemplo                                                                  |
| `20260423120000_seed_demo_account.sql` | Función `public.seed_demo_data` y trigger `on_auth_user_seed_demo_data` para la cuenta demo |

## Inicio rápido

### Requisitos

- Node.js `>= 20.9` y npm
- Opcional: Docker y [Supabase CLI](https://supabase.com/docs/guides/local-development) para ejecutar el stack local

### Instalación

```bash
npm install
```

Crea `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_DATA_SOURCE=mock

# Para usar Supabase, cambia el valor anterior a "supabase" y completa:
# NEXT_PUBLIC_SUPABASE_URL=<TU_SUPABASE_URL>
# NEXT_PUBLIC_SUPABASE_ANON_KEY=<TU_SUPABASE_ANON_KEY>
```

`NEXT_PUBLIC_DATA_SOURCE` admite `mock` (por defecto) o `supabase`. El archivo `.env.local` está ignorado por Git (`.gitignore`).

### Ejecutar

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Supabase

### Entorno local

```bash
supabase start
supabase db reset
```

`supabase db reset` aplica las tres migraciones desde cero. Configuración relevante de `supabase/config.toml`:

| Servicio         | Dirección                |
| ---------------- | ------------------------ |
| API              | `http://127.0.0.1:54321` |
| Postgres         | `127.0.0.1:54322`        |
| Studio           | `http://127.0.0.1:54323` |
| Redirect de auth | `http://localhost:3000`  |

La confirmación de correo está desactivada para desarrollo local.

### Proyecto remoto

```bash
supabase link --project-ref <PROJECT_REF>
supabase db push
```

Configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` con los valores de tu proyecto y usa `NEXT_PUBLIC_DATA_SOURCE=supabase`.

## Cuenta demo

Disponible al usar `NEXT_PUBLIC_DATA_SOURCE=supabase`:

- **Acceso rápido:** botón «Entrar con cuenta demo» en `/signin`.
- **Credenciales:** `demo@minoa.app` / `Demo1234!` (definidas en `utils/demo-account.ts`).

Al registrarse ese correo, el trigger `on_auth_user_seed_demo_data` ejecuta `public.seed_demo_data` y siembra **20 notas y 8 etiquetas** sin depender del orden de registro.

## Atajos de teclado

Definidos en `keyboard/shortcuts.ts` (usa `⌘` en macOS o `Ctrl` en Windows/Linux):

| Acción                   | Atajo                  |
| ------------------------ | ---------------------- |
| Enfocar buscador         | `⌘ / Ctrl + K`         |
| Abrir modal de etiquetas | `⌘ / Ctrl + Shift + O` |
| Crear nueva nota         | `⌘ / Ctrl + Shift + N` |
| Abrir menú de notas      | `⌘ / Ctrl + I`         |
| Cambiar tema             | `⌘ / Ctrl + D`         |
| Abrir modal de atajos    | `⌘ / Ctrl + Shift + A` |
| Mover nota a la papelera | `⌘ / Ctrl + Delete`    |
| Añadir o quitar favorito | `F`                    |

## Scripts

| Comando            | Descripción            |
| ------------------ | ---------------------- |
| `npm run dev`      | Servidor de desarrollo |
| `npm run build`    | Build de producción    |
| `npm run start`    | Servidor de producción |
| `npm run lint`     | ESLint                 |
| `npx tsc --noEmit` | Comprobación de tipos  |

## Estructura del proyecto

```text
.
├── app/                     # App Router: /, /signin, /signup, layout y globals.css
├── components/              # UI: sidebar/, notes/, editor/, common/, mobile/
├── store/note.ts            # Store Zustand (estado optimista y navegación móvil)
├── gateways/                # Orquestación de servicios (appGateway)
├── services/                # Lógica de negocio (notes, tags, profile, auth)
├── repositories/            # Adaptadores mock/ y supabase/
├── keyboard/                # Definición y provider de atajos
├── providers/               # Proveedores globales (temas, teclado)
├── types/                   # Tipos, vistas del sistema y ordenación
├── utils/                   # Helpers, cliente Supabase y cuenta demo
├── supabase/migrations/     # Esquema y datos semilla SQL
└── docs/screenshots/        # Capturas pendientes
```

---

Minoa · Construido con Next.js, HeroUI, Tiptap y Supabase.
