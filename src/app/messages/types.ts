/**
 * Los textos de `<UIMarkdownEditor>`, con los menús de Crepe. El paquete los trae en español e inglés; `editor.messages`
 * los sobrescribe o añade otros idiomas, y la prop `placeholder` gana sobre el suyo.
 *
 * @since 1.0.0
 * @example
 * ```ts
 * import type { UIMarkdownEditorMessages } from '@meekojs/editor/module'
 *
 * const french: Partial<UIMarkdownEditorMessages> = { visual: 'Visuel', code: 'Code' }
 * ```
 */
export interface UIMarkdownEditorMessages {
	/** Mientras llega el editor, en el marcador del primer pintado. */
	readonly loading: string
	/** `aria-label` del conmutador. */
	readonly mode: string
	readonly visual: string
	readonly code: string
	/** Documento que el modo visual no podría guardar sin reescribir bloques ajenos. */
	readonly unsafe: string
	/** El chunk del editor no se pudo cargar. */
	readonly failed: string
	/** Documento vacío, si no se pasa `placeholder`. */
	readonly placeholder: string
	readonly groupText: string
	readonly text: string
	/** Título de cada nivel del menú: se le añade el número. */
	readonly heading: string
	readonly quote: string
	readonly divider: string
	readonly groupList: string
	readonly bulletList: string
	readonly orderedList: string
	readonly taskList: string
	readonly groupAdvanced: string
	readonly codeBlock: string
	readonly table: string
	readonly bold: string
	readonly italic: string
	readonly strikethrough: string
	readonly inlineCode: string
	readonly link: string
	readonly linkPlaceholder: string
	readonly languageSearch: string
	readonly languageEmpty: string
	readonly copy: string
}

/** Los textos cambiados de cada idioma, por su etiqueta. */
export type EditorMessageOverrides = Readonly<Record<string, Partial<UIMarkdownEditorMessages>>>
