# Meeko Editor

Editor de Markdown para [Meeko](https://meekojs.com) con dos modos: visual, para escribir viendo el formato, y código, el texto tal cual. Guarda sin reescribir los bloques que no has tocado.

**Guía con ejemplos: [ui.meekojs.com/components/markdown-editor](https://ui.meekojs.com/components/markdown-editor).**

## Instalación

Necesitas `@meekojs/meeko` `>=2.1 <3` y `@meekojs/ui` `>=3.1 <5`. Crepe y CodeMirror vienen con el paquete.

```sh
pnpm add @meekojs/editor @meekojs/ui
```

```ts
// meeko.config.ts
import { defineMeekoConfig } from '@meekojs/meeko/framework'

export default defineMeekoConfig({
	modules: ['@meekojs/ui', '@meekojs/editor'],
})
```

## Ejemplo mínimo

```html
<script lang="ts">
	const text = signal('# Hola')
</script>

<template>
	<UIMarkdownEditor
		label="Contenido"
		model="text"
	/>
</template>
```

`model:mode` cambia entre `visual` y `code`. El editor visual pesa unos 360 KB comprimido, en un trozo aparte que el navegador sólo pide al abrirlo. La altura se cambia con `--ui-markdown-editor-height`.

## Textos

Vienen en español e inglés, y siguen el idioma de `@meekojs/ui`. Para cambiarlos o añadir otro:

```ts
export default defineMeekoConfig({
	modules: ['@meekojs/ui', '@meekojs/editor'],
	editor: {
		messages: {
			es: { placeholder: 'Escribe la entrada' },
			fr: { visual: 'Visuel', code: 'Code' },
		},
	},
})
```

## Desde `@meekojs/ui/editor`

El componente, sus props y sus clases son los mismos. Cambia el módulo y los imports a `@meekojs/editor`, quita del `package.json` las dependencias de Crepe y CodeMirror que sólo usaba el editor, y mueve `ui.messages.<idioma>.markdownEditor` a `editor.messages.<idioma>`. Lo que tuvieras en `ui.defaults.markdownEditor` va en la prop `class` o `ui` de cada editor.
