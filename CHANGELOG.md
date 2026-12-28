# Cambios de Meeko Editor

## 2.0.0 — 2026-12-28

- **Funciona con `@meekojs/ui` 5, y sólo con ella** ([#1119](https://github.com/meekojs/meeko/issues/1119)). Pide también `@meekojs/meeko` 2.14. Con la 3 o la 4 de UI, sigue en la 1.0.1. Cómo cambiar está en el [README](README.md#desde-la-1).
- **Tiene el aspecto de los campos de la 5:** el mismo borde, foco, conmutador y marcador de carga. El texto se ve como en `UIProse`, y los menús que flotan, como un popover. Los colores siguen el tema y la marca.
- **Ya no hay prop `ui`,** como en el resto de UI 5: queda `class`, en la raíz. Las clases de dentro son internas.
- **La altura se cambia con `--editor-height`,** en lugar de `--ui-markdown-editor-height`.
- **Visual y Código son botones de opción:** se cambian también con las flechas del teclado.
- **Enfocar un texto que empieza por un título no lo mueve,** y los dos botones de cada bloque caben a su izquierda.
- **En un iPhone, tocar el modo código ya no amplía la página.**

## 1.0.1 — 2026-12-28

- **Funciona también con `@meekojs/ui` 4** ([#1053](https://github.com/meekojs/meeko/issues/1053)). Con la 1.0.0, instalarlos juntos daba un aviso o un error de versiones incompatibles.

## 1.0.0 — 2026-12-27

- **`UIMarkdownEditor` tiene paquete propio** ([#996](https://github.com/meekojs/meeko/issues/996)). Era `@meekojs/ui/editor`: conserva sus props, sus clases y lo que exporta. Crepe y CodeMirror son ahora dependencias del paquete, así que no hay que instalarlos. Cómo cambiar está en el [README](README.md#desde-meekojsuieditor).
- **Los textos se cambian con `editor.messages`,** en lugar de `ui.messages.<idioma>.markdownEditor`. `ui.defaults.markdownEditor` no tiene equivalente.
- **El asa de una columna o de una fila la selecciona también con `prosemirror-view` 1.43 o posterior.** Con esas versiones, en una tabla junto a un bloque de código, el foco se iba al código.
