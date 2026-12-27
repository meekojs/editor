import { defineMeekoModule } from '@meekojs/meeko/framework'
import { existsSync } from 'node:fs'

import type { EditorModuleOptions } from './options'

import { resolveMessages } from './options'

export type { UIMarkdownEditorMessages } from './app/messages/types'
export type { EditorModuleOptions } from './options'

declare module '@meekojs/meeko/framework' {
	interface MeekoConfig {
		/** Opciones de `@meekojs/editor`, que se registra con `modules: ['@meekojs/ui', '@meekojs/editor']`. */
		readonly editor?: EditorModuleOptions
	}
}

/** The package as it was built, `dist/`, and its sources, next to it: the published package keeps only their sheets. */
const distDir = new URL('./', import.meta.url)
const sourceDir = new URL('../src/', distDir)

/** The module of `@meekojs/ui` that registers the same component. */
const replacedModules = ['@meekojs/ui/editor', '@meekojs/ui/editor/module']

/** What the browser imports from the editor chunk: `meeko dev` prebundles them before the first visit. */
const browserDependencies = [
	'@codemirror/lang-css',
	'@codemirror/lang-html',
	'@codemirror/lang-javascript',
	'@codemirror/lang-json',
	'@codemirror/language',
	'@codemirror/view',
	'@lezer/highlight',
	'@milkdown/crepe/builder',
	'@milkdown/crepe/feature/block-edit',
	'@milkdown/crepe/feature/code-mirror',
	'@milkdown/crepe/feature/cursor',
	'@milkdown/crepe/feature/link-tooltip',
	'@milkdown/crepe/feature/list-item',
	'@milkdown/crepe/feature/placeholder',
	'@milkdown/crepe/feature/table',
	'@milkdown/crepe/feature/toolbar',
	'@milkdown/kit/core',
	'@milkdown/kit/plugin/upload',
	'@milkdown/kit/preset/commonmark',
	'@milkdown/kit/prose/state',
	'@milkdown/kit/utils',
] as const

/**
 * Módulo que registra `<UIMarkdownEditor>` en una aplicación, con sus estilos. Necesita `@meekojs/ui`, de donde salen
 * los tokens, el foco y el idioma. Crepe y CodeMirror van en un chunk aparte, que el navegador sólo pide con el editor.
 *
 * @since 1.0.0
 * @example
 * ```ts
 * import { defineMeekoConfig } from '@meekojs/meeko/framework'
 *
 * export default defineMeekoConfig({
 * 	modules: ['@meekojs/ui', '@meekojs/editor'],
 * 	editor: { messages: { es: { placeholder: 'Escribe la entrada' } } },
 * })
 * ```
 */
export default defineMeekoModule<EditorModuleOptions>({
	meta: { name: '@meekojs/editor', configKey: 'editor', compatibility: { meeko: '>=2.1 <3' } },
	setup(options, meeko) {
		const replaced = meeko.config.modules?.find((name) => replacedModules.includes(name))
		if (replaced) throw new Error(`editor: "${replaced}" and "@meekojs/editor" both register <UIMarkdownEditor>: remove "${replaced}" from modules`)
		const messages = resolveMessages(options)

		// `meeko dev` with the package linked compiles the sources, so that a change shows without a build.
		const useSource = meeko.dev && existsSync(new URL('module.ts', sourceDir))
		const app = new URL('app/', useSource ? sourceDir : distDir)
		meeko.addComponentsDir(new URL('components', app), {
			prefix: 'UI',
			exclude: ['**/internal/**'],
			// Without it Meeko also registers `UIMarkdownEditorIndex`, a deprecated alias.
			rename: { 'MarkdownEditor/Index': 'UIMarkdownEditor' },
			generateTypesInDev: useSource,
		})
		// The theme and the shell, without Crepe: they keep the marker of the first paint in its place.
		meeko.addStylesheet(new URL('app/components/MarkdownEditor/theme.css', sourceDir))
		if (Object.keys(messages).length) meeko.addPlugin({ src: new URL(`plugins/messages.${useSource ? 'ts' : 'js'}`, app), options: messages })
		meeko.addVitePlugin({
			name: 'meeko-editor',
			config: () => ({
				// Milkdown renders its menus with the Vue that comes inside its chunk: no Options API and no
				// devtools there, and no warning in the console for flags nobody set.
				define: {
					__VUE_OPTIONS_API__: 'false',
					__VUE_PROD_DEVTOOLS__: 'false',
					__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
				},
				// The package is served file by file, so Vite would find these only on the first visit to the
				// editor, and would reload the page in the middle of it.
				optimizeDeps: { include: browserDependencies.map((name) => `@meekojs/editor > ${name}`) },
			}),
		})
	},
})
