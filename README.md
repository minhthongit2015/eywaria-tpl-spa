# Web SPA Default Template

A SolidJS single-page app, scaffolded as a five-package Eywarian workspace.

```
pnpm install
pnpm dev          # http://localhost:4200
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

## The one structural decision

**The application frame is not this template's to own.** Bootstrap, providers, the router, the
theme shell, the responsive chrome, the appearance switch, and the catch-all route all come from a
single `createAppComposite()` call in `@eywaria-libs/ui-prebuilt/infrastructure`
(`packages/app/src/app.tsx`).

What the template supplies is only what is genuinely product-specific: the route table, the
navigation wording, the pages, and the data behind them. That is not a preference — a locally owned
`AppProvider`, router, theme shell, or outer shell is a contract violation even when it is built
from `ui-library` primitives, because it forks responsiveness, keyboard reachability, and
accessibility work that the shared frame has already solved once for every app.

The same rule runs one level down: every panel, table, metric tile, badge, and feed on these pages
is a public export from `@eywaria-libs/ui-library` or `@eywaria-libs/ui-prebuilt`. There is no local
stylesheet and no local component library — `AppProvider` brings `CssBaseline` and the theme with
it.

## Packages

| Package | Owns |
| --- | --- |
| `app` | Vite entry, the `createAppComposite` route table, and the product pages |
| `core` | UI-free schemas, sample data, and the single exported `spaCoreAPI` instance |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

### Dependency direction

`core` imports nothing from the workspace. `eywarian` imports `core`. `client` imports neither — it
takes the definition as a parameter, which is what keeps connection lifecycle out of the definition
and the definition out of the transport. `app` composes all three; `test` imports what it exercises.

### One core API instance

`packages/core/src/SpaCoreService.ts` exports `spaCoreAPI`, and that one object is what the pages
call _and_ what `SpaEywarianAPI` exposes under its `core` branch. Constructing a second service, or
assigning method bodies onto the API proxy from the entry package, would let the UI and the Eywaria
server observe two different applications.

## Getting Started

```bash
pnpm dev          # Dev server at http://localhost:4200 (packages/app)
pnpm build        # Typecheck every package, then build packages/app
pnpm test         # @eywaria-tpl-spa/test — the only package with test files
pnpm typecheck    # Type-check @eywaria-tpl-spa/* packages
pnpm lint         # ESLint over the whole workspace root
pnpm lint:fix     # ESLint with --fix
pnpm format       # Prettier --write over the whole workspace root
pnpm format:check # Prettier --check (non-mutating)
```

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

The app connects to the Eywaria server at `ws://localhost:4000/ws` in development; point it elsewhere
with `VITE_EYWARIA_SERVER_WEB_SOCKET_URL`; the real `.env` belongs in the delivery package,
not the repository root, and `.env.example` says which. A production build that sets neither
derives the endpoint from the page that served it. Registration is deliberately not awaited before the first paint — a reader
who cannot reach the server still gets the app.

## Vite alias workaround

`packages/app/vite.config.ts` aliases the `@eywaria-libs/*` packages to their built `dist/` entry
points inside `packages/app/node_modules`. Keep those aliases while the shared UI packages expose
raw `development` source paths that are not directly resolvable from a generated copy.

## Adding a page

1. Create `packages/app/src/pages/MyPage.tsx` with a **default export**.
2. Add one entry to the `routes` array in `packages/app/src/app.tsx`.

That is the whole change: the navigation, the active state, the breadcrumb, and the bottom bar are
derived from the route table, so there is no second list to keep in sync.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is an **app** eywarian: an
application people use. It holds no key — a bundle is not a place a secret can live — and reaches
the system only through a person who signs in to it, never further than that person. Its eywarian
id is the id its definition declares (`eywarian:<id>`), and it is the `clientId` its sign-in names.

It is declared in `eywaria.registration.json` at this project's root, with the origins its dev
server is reached at — set `eywarianId` to its definition's id and the origins to its ports when you
rename it. A native app (Capacitor, Tauri) lists its webview's origins; one with no browser origin
lists none.

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url>` signed in with your own key, or
  register it on the console's Eywarians page.

A sign-in from an origin it does not list is refused `EYWARIAN_ORIGIN_REFUSED`.

**Who can register: `"users": "owner-reach"`.** The manifest entry admits only the accounts its owner can reach: a person who registers on their own is refused at sign-in, and the sign-in and register pages ask the server whether registration is open for this app's `clientId`, so they show no Register link and the register form says it is closed. That is the right start for an app still being built, and nobody can sign up to it by accident. To let anyone create an account, set `"users": "any"` on the entry and run the `apply` above; the Register link, the form and the social "create account" buttons then appear with no change to the code.

## Users, permissions and data from Eywaria

Eywaria is its user system; it writes none of it. Every call is decided as the signed-in person AND
this app's layer, and the server refuses whatever they do not hold — so hiding a control the person
lacks (in a SolidJS app, `useCaller()` and `useEywarianAccess(id)` from
`@eywaria/eywaria-client-solidjs`) is a convenience, not the protection. Its tables come from its store:
`(await eywaria.store()).table(name, spec)` is the signed-in person's own; data every user shares
is in the app's, `eywaria.store({ for: 'app' })`. People see their access on every eywarian at the Eywaria console's
`/account/access`. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.
