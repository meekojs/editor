# @meekojs/editor

`<UIMarkdownEditor>`, el editor de Markdown de Meeko, sobre Crepe (Milkdown) y CodeMirror. Repositorio de un solo paquete, sin workspace; antes era `@meekojs/ui/editor`, y su historial viene de [meekojs/ui](https://github.com/meekojs/ui). La documentación pública está en el [monorepo de Meeko](https://github.com/meekojs/meeko).

## Estructura

- `src/module.ts` y `options.ts`: módulo de Meeko y sus opciones. Se ejecutan en Node: de `src/app/` sólo toman los textos.
- `src/index.ts`: la entrada, sin Crepe.
- `src/app/components/MarkdownEditor/`: el componente. `logic.ts` es el guardado por bloques; `internal/crepe.ts`, la receta de Crepe, que sólo se carga con `import()` en el navegador; `style.css`, el marco, y `theme.css`, lo que viste el HTML de Milkdown.
- `src/app/messages/`: los textos (`es.ts`, `en.ts`) y `resolve.ts`, que elige los del documento con `useUILocales()` de `@meekojs/ui`.
- `api.json`: la API del componente, que lee la documentación. Se escribe a mano y `tests/api.test.mjs` la compara con las fuentes.
- `scripts/`: construcción de `dist/`. `meeko-package.mjs` es el único sitio que sabe dónde están los archivos de los paquetes instalados.
- `tests/`: pruebas `node:test`; `tests/fixtures/markdown/` son documentos reales, que tienen que volver byte a byte.

## Comandos

Requiere Bun 1.5.0 y Node.js 24+: Bun instala, construye, comprueba los tipos y ejecuta las pruebas unitarias; ESLint, Prettier y las pruebas de navegador usan Node.js.

- `bun install`, `bun run build`, `bun run check`, `bun run lint`, `bun run format:check`. Con `run`: `bun build` y `bun test` son órdenes propias de Bun, no los scripts.
- `bun run test` construye y ejecuta `tests/*.test.mjs`; `bun run test:unit`, sin construir; `bun run test:e2e`, las de navegador.
- Las pruebas leen `dist/`: para una sola, `bun run build` y después `bun test tests/<archivo>.test.mjs --timeout 120000`. También pasan con `node --test`, que es como las ejecuta `main.yml`.
- Las de navegador usan el Chrome instalado o el de `MEEKO_CHROME_PATH`.

### Hasta que se publique `@meekojs/ui` 3.1

El paquete usa `useUILocales()` y `styles/layers.css`, que aún no están en npm. La CI instala UI desde su `main` con `.github/actions/ui-from-main`. En local, desde un clon de `meekojs/ui`:

```sh
bun pm pack --destination /ruta/temporal
```

y aquí `bun add --dev "@meekojs/ui@file:/ruta/temporal/meekojs-ui-<versión>.tgz"`. No subas ese cambio de `package.json` y `bun.lock`. Con la 3.1 en npm: sube la versión de `devDependencies`, quita el paso de `ci.yml` y este apartado. Hasta entonces `publish.yml` falla al empaquetar, a propósito: el paquete no se podría instalar.

## Reglas

- El aspecto es de `@meekojs/ui`: tokens `--ui-*`, sus capas y sus clases compartidas (`ui-focus-ring`, `ui-tone-warning`). `tests/styles.test.mjs` falla si UI deja de tener algo que se usa aquí. No se importa nada de UI que no esté en sus `exports`.
- No cambies una opción de `internal/crepe.ts` sin ejecutar `tests/editor.e2e.mjs`: sin esa receta, Crepe estropea la mayoría de los documentos.
- `@milkdown/*` va con versión exacta: la receta corrige fallos suyos. ProseMirror llega por él con un rango: quien instala recibe la última, así que un fallo con ella se corrige en el código, no con un `override`.
- Un `import` de Crepe, CodeMirror o Lezer sólo puede estar en `internal/crepe.ts`, y su nombre en `browserDependencies` de `module.ts`.
- `overrides` lleva `katex` a 0.19, la de Crepe, hasta que `micromark-extension-math` la admita. No llega a quien instala el paquete.
- TypeScript, identificadores en inglés y JSDoc público en español. Los imports relativos en `src/` no llevan `.js`. No edites `dist/`.
- `@meekojs/meeko` y `@meekojs/ui` son peers y devDependencies: si usas algo nuevo de ellos, sube el mínimo del peer. `main.yml` prueba cada día contra el `main` de los dos.
- Los avisos de Dependabot no leen `bun.lock`: `audit.yml` ejecuta cada día `bun audit` y falla con una vulnerabilidad alta o crítica.
- Lo que cambie para quien instala el paquete lleva su entrada en `CHANGELOG.md`, bajo `## Sin publicar`.

## Git

Conventional Commits en español e imperativo. Cada tarea termina con su PR en verde hacia `main`; no crees etiquetas de publicación ni apruebes la publicación en npm sin autorización de Diego. Las incidencias viven en [meekojs/meeko](https://github.com/meekojs/meeko/issues).

`main` exige el check `test`, y sólo un administrador crea etiquetas `v*`. Una etiqueta ejecuta `publish.yml`, que pasa toda la CI sobre ese commit antes de pedir la aprobación. Para ensayarlo sin publicar: `gh workflow run publish.yml --ref <rama>`.
