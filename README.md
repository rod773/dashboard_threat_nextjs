# Threat Intelligence Dashboard

Dashboard web de **threat intelligence** que agrega feeds públicos de
vulnerabilidades, ransomware y noticias de seguridad. **No tiene backend
propio**: todo se resuelve con Route Handlers y Server Components de
Next.js que consumen APIs públicas, con caché en servidor y sin base de
datos.

---

## 1. Stack técnico

| Capa | Tecnología |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, React 19) + TypeScript |
| Estilos | Tailwind CSS 4 + shadcn/ui (estilo `base-nova`, tema oscuro por defecto) |
| Gráficos | Recharts |
| RSS | `rss-parser` |
| Gestor de paquetes | **yarn** (v1) |
| Caché | `"use cache"` + `cacheLife`/`cacheTag` + `revalidateTag` (Cache Components) |
| Despliegue | Vercel (plan gratuito) |

> Nota: el prompt original hablaba de `revalidateTag` / `unstable_cache`.
> En Next.js 16 con `cacheComponents: true` (activado por defecto en los
> proyectos nuevos), el API recomendada es la directiva `"use cache"` con
> `cacheLife` y `cacheTag`; `unstable_cache` queda deprecado. Se usa
> `revalidateTag(tag, …)` para la invalidación on-demand desde un Route
> Handler, tal como pide el enunciado.

---

## 2. Qué hace cada página

| Ruta | Descripción |
| --- | --- |
| `/` | **Resumen**: tarjetas de KPI (total CVE en NVD, entradas KEV, víctimas ransomware en 30 días, noticias), dona de severidad de los últimos 50 CVEs, gráfico de víctimas por día (14 días) y crews más activos, listas de CVEs recientes, noticias y KEV recientes. |
| `/cves` | Listado de CVEs con **búsqueda por palabra clave**, **filtro de severidad** (Crítico/Alto/Medio/Bajo) y paginación. Los filtros se envían por URL (`?q=…&severity=HIGH&page=2`). |
| `/cves/[id]` | **Detalle de un CVE**: descripción, métricas CVSS (puntuación, vector, CWE), fechas, referencias y aviso destacado si la vulnerabilidad está en el catálogo KEV de CISA. |
| `/kev` | Catálogo completo **Known Exploited Vulnerabilities** de CISA (~1.800 entradas) con búsqueda (CVE/vendor/producto) y filtro «solo campañas de ransomware conocidas», paginado. |
| `/ransomware` | Víctimas recientes y crews de `ransomware.live`: KPIs (7/30 días), gráfico de víctimas por día (30 días), top de crews, tabla de víctimas recientes (con sector, país y enlace a la fuga) y tabla de crews. |
| `/news` | Noticias agregadas de los RSS de **The Hacker News** y **BleepingComputer**, ordenadas por fecha, con pestañas por fuente. |
| `/ip` | Buscador de **reputación de IP** con AbuseIPDB (puntuación de abuso, ISP, país, informes). Requiere API key (ver §6). |

Todas las páginas son componentes de servidor; los gráficos, filtros y el
buscador de IP son Client Components.

---

## 3. Estructura del proyecto

```
src/
├── app/
│   ├── layout.tsx              # Layout global: sidebar + header + tema oscuro
│   ├── page.tsx                # Home: resumen + widgets (Suspense + skeletons)
│   ├── cves/
│   │   ├── page.tsx            # Lista de CVEs con filtros (searchParams)
│   │   └── [id]/page.tsx       # Detalle de un CVE
│   ├── kev/page.tsx            # CISA Known Exploited Vulnerabilities
│   ├── ransomware/page.tsx     # Víctimas, crews y tendencias
│   ├── news/page.tsx           # Noticias agregadas de RSS
│   ├── ip/page.tsx             # Búsqueda de reputación de IP
│   └── api/
│       ├── cves/route.ts       # GET → NVD API 2.0        (caché ~30 min)
│       ├── kev/route.ts        # GET → CISA KEV JSON      (caché ~60 min)
│       ├── ransomware/route.ts # GET → ransomware.live    (caché ~15 min)
│       ├── news/route.ts       # GET → RSS                (caché ~30 min)
│       ├── ip/route.ts         # GET → AbuseIPDB (env key, sin caché)
│       └── revalidate/route.ts # GET → revalidateTag on-demand
├── components/
│   ├── ui/                     # shadcn/ui (button, card, table, badge, tabs…)
│   ├── layout/sidebar.tsx      # Navegación lateral (client, usePathname)
│   ├── layout/header.tsx       # Barra superior + nav móvil (client)
│   ├── cve-card.tsx            # Tarjeta de CVE + badge de severidad
│   ├── kev-table.tsx           # Tabla del catálogo KEV
│   ├── ransomware-chart.tsx    # Gráficos Recharts (víctimas/día, top crews)
│   ├── severity-chart.tsx      # Dona de severidad CVSS
│   ├── news-list.tsx           # Lista de noticias RSS
│   ├── ip-search.tsx           # Formulario + resultado de reputación (client)
│   ├── cve-filters.tsx         # Filtros de búsqueda/severidad (client)
│   ├── kev-filters.tsx         # Filtros del catálogo KEV (client)
│   ├── pagination.tsx          # Paginación por enlaces
│   ├── page-heading.tsx        # Cabecera de página
│   ├── skeletons.tsx           # Fallbacks de Suspense
│   └── widgets.tsx             # Widgets del home (Server Components cacheados)
└── lib/
    ├── types.ts                # Interfaces: Cve, KevEntry, RansomwareVictim, NewsItem…
    ├── nvd.ts                  # Cliente NVD API 2.0 + mapeo a tipo Cve
    ├── kev.ts                  # Cliente del feed KEV de CISA
    ├── rss.ts                  # Parser RSS (The Hacker News, BleepingComputer)
    ├── ransomware.ts           # Cliente ransomware.live + estadísticas agregadas
    ├── stats.ts                # Agregaciones: víctimas por día, top crews
    └── format.ts               # Formateo de fechas y conteos «desde hace N días»
```

---

## 4. Flujo de datos

```
                    ┌────────────────────────────────────────────┐
  Navegador  ─────► │  Páginas (Server Components)              │
                    │  home · cves · kev · ransomware · news · ip │
                    └───────────────┬────────────────────────────┘
                                    │ llama directamente (sin HTTP)
                                    ▼
                    ┌────────────────────────────────────────────┐
                    │  lib/*  — funciones con "use cache"        │
                    │  getCves · getKev · getNews ·              │
                    │  getRansomwareStats · getCveById           │
                    │  caché en servidor (cacheLife + cacheTag)  │
                    └───────────────┬────────────────────────────┘
                                    │ fetch (solo en miss/revalidate)
                                    ▼
        ┌───────────────┬───────────────┬───────────────┬──────────────┐
        ▼               ▼               ▼               ▼              ▼
   NVD API 2.0     CISA KEV       ransomware.live   RSS (THN,     AbuseIPDB
   (vulnerabilid.) (explotadas)   (víctimas/crews)  Bleeping)     (solo /api/ip)

  Cualquier cliente externo también puede consumir los mismos datos
  a través de los Route Handlers:  /api/cves · /api/kev ·
  /api/ransomware · /api/news · /api/ip
```

Las páginas **no hacen HTTP contra sí mismas**: llaman a las funciones de
`lib/` (mismo origen de caché que los Route Handlers). Así, un dato ya
cacheado por el home se reutiliza en `/cves` sin volver a tocar la API
externa.

---

## 5. Sistema de caché (sin base de datos)

Next.js 16 corre con `cacheComponents: true` (en `next.config.ts`). La
caché se configura en cada función de `lib/` con tres piezas:

```ts
export async function getKev(): Promise<KevResult> {
  "use cache";                                            // directiva
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 }); // TTL
  cacheTag("kev");                                        // etiqueta
  // … fetch con try/catch → nunca revienta el build …
}
```

| Fuente | Función | `revalidate` | Etiqueta |
| --- | --- | --- | --- |
| NVD (CVEs) | `getCves`, `getCveById` | 30 min | `cves` |
| CISA KEV | `getKev` | 60 min | `kev` |
| ransomware.live | `getRansomwareData`, `getRansomwareStats` | 15 min | `ransomware` |
| RSS | `getNews` | 30 min | `news` |
| Widgets del home | `HomeStats`, `SeverityWidget`… | 15–60 min | `home-stats` |

Comportamiento:

- **Prerender**: en `next build` las funciones cacheadas se ejecutan una
  vez y sus resultados entran en el HTML estático / App Shell. Por eso el
  build hace llamadas reales a los feeds.
- **Revalidación en background**: cuando llega una petición con la caché
  vencida, se sirve el dato viejo y se regenera en segundo plano
  (stale-while-revalidate).
- **Invalidación on-demand**:

  ```bash
  curl "http://localhost:3000/api/revalidate?tag=news"
  # → { "revalidated": true, "tag": "news" }
  ```

  El endpoint acepta los tags `cves`, `kev`, `news`, `ransomware` y
  `home-stats`, y llama a `revalidateTag(tag, { expire: 0 })` (expiración
  inmediata, firma de dos argumentos obligatoria en Next 16).
- **Resiliencia**: todos los `fetch` van envueltos en `try/catch` y
  devuelven `{ …, error }`. Si una API externa falla durante el build o
  en runtime, la página muestra un aviso en lugar de romper.
- **Rate limits**: NVD permite 5 peticiones/30 s sin clave; el home
  comparte caché con `/cves` para minimizar llamadas. Si quieres margen,
  añade `NVD_API_KEY` (§6).

Los Route Handlers no se cachean por sí mismos; heredan la caché de las
funciones de `lib/` que invocan (`/api/kev` y `/api/ransomware` aparecen
como estáticos con su TTL en el resumen de `next build`).

---

## 6. Variables de entorno

Crea un `.env.local` (opcionales salvo donde se indique):

```bash
# Opcional — sube el rate limit de NVD de 5 a 50 peticiones/30 s
NVD_API_KEY=tu_clave_de_nvd

# Necesaria para /api/ip — clave gratuita en https://www.abuseipdb.com
ABUSEIPDB_API_KEY=tu_clave_de_abuseipdb
```

- Sin `ABUSEIPDB_API_KEY`, `/api/ip` responde `503` con instrucciones
  (la clave nunca se expone al navegador; se lee en el servidor).
- Las claves se declaran tipadas en `src/env.d.ts`.

---

## 7. API pública del propio dashboard

| Endpoint | Parámetros | Caché |
| --- | --- | --- |
| `GET /api/cves` | `q`, `severity`, `page` | ~30 min |
| `GET /api/kev` | — (catálogo completo) | ~60 min |
| `GET /api/ransomware` | — (víctimas + crews) | ~15 min |
| `GET /api/news` | `limit` (1–100, por defecto 30) | ~30 min |
| `GET /api/ip` | `ip` (IPv4/IPv6) | sin caché (en vivo) |
| `GET /api/revalidate` | `tag` (allowlist) | invalida |

---

## 8. Puesta en marcha

```bash
yarn install      # dependencias
yarn dev          # desarrollo → http://localhost:3000
yarn build        # build de producción (hace fetch a los feeds)
yarn start        # sirve el build
yarn lint         # ESLint (eslint-config-next)
```

---

## 9. Despliegue en Vercel

1. Sube el repo a GitHub e impórtalo en [vercel.com](https://vercel.com)
   (detector automático de Next.js, plan Hobby gratis).
2. Añade las variables de entorno en *Project → Settings → Environment
   Variables* (`NVD_API_KEY`, `ABUSEIPDB_API_KEY`).
3. Deploy. No hace falta base de datos ni servidor propio.

Consideraciones del plan gratuito:

- La caché `"use cache"` **en memoria** no sobrevive entre invocaciones
  serverless; por eso las páginas se **prerenderizan** y revalidan como
  ISR, lo que sí persiste en el CDN de Vercel.
- Los Route Handlers `ƒ (Dynamic)` (`/api/cves`, `/api/news`, `/api/ip`)
  se ejecutan bajo demanda y respetan el límite del plan.
- Si el build sufre rate limit de NVD, configura `NVD_API_KEY`.

---

## 10. Decisiones de diseño y limitaciones

- **Fuentes públicas sin clave** (NVD, CISA, ransomware.live, RSS). AbuseIPDB
  es el único servicio con key, y es opcional salvo para la página de IP.
- **Fechas relativas**: `Date.now()` solo se usa dentro de funciones con
  `"use cache"` o en el cliente (regla de prerender de Next 16).
- **Filtro de severidad en `/cves`**: se aplica sobre cada página de 20
  resultados de NVD (la API no se filtra por severidad para no arriesgar
  errores 400), y así se indica en la UI.
- **`/cves/[id]` no se pre-renderiza** (no hay `generateStaticParams`): se
  sirve como App Shell con los datos entrando detrás de un `<Suspense>`.
- **Rate limit de NVD**: sin clave son 5 peticiones/30 s; las páginas
  comparten caché para reducir llamadas, pero evita barridos de búsqueda
  masivos en desarrollo.
- El feed de ransomware.live expone las **últimas 100 víctimas**; los KPI
  de 7/30 días se calculan sobre ese feed (acotado), no sobre el histórico
  completo.
