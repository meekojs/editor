# Cambios de Meeko Editor

## 1.0.1 — 2026-12-28

- **Funciona también con `@meekojs/ui` 4** ([#1053](https://github.com/meekojs/meeko/issues/1053)). Con la 1.0.0, instalarlos juntos daba un aviso o un error de versiones incompatibles.

## 1.0.0 — 2026-12-27

- **`UIMarkdownEditor` tiene paquete propio** ([#996](https://github.com/meekojs/meeko/issues/996)). Era `@meekojs/ui/editor`: conserva sus props, sus clases y lo que exporta. Crepe y CodeMirror son ahora dependencias del paquete, así que no hay que instalarlos. Cómo cambiar está en el [README](README.md#desde-meekojsuieditor).
- **Los textos se cambian con `editor.messages`,** en lugar de `ui.messages.<idioma>.markdownEditor`. `ui.defaults.markdownEditor` no tiene equivalente.
- **El asa de una columna o de una fila la selecciona también con `prosemirror-view` 1.43 o posterior.** Con esas versiones, en una tabla junto a un bloque de código, el foco se iba al código.
