import type { EditorMessageOverrides, UIMarkdownEditorMessages } from './app/messages/types'

import { spanish } from './app/messages/es'

/**
 * Opciones de `@meekojs/editor`, en la clave `editor` de `meeko.config.ts`.
 *
 * @since 1.0.0
 * @example
 * ```ts
 * import type { EditorModuleOptions } from '@meekojs/editor/module'
 *
 * const editor: EditorModuleOptions = { messages: { es: { placeholder: 'Escribe la entrada' }, fr: { visual: 'Visuel' } } }
 * ```
 */
export interface EditorModuleOptions {
	/**
	 * Textos propios por idioma, con sus etiquetas (`es`, `pt-BR`): cambian los del paquete o añaden un idioma. Lo que
	 * falte sale de los idiomas de reserva de `@meekojs/ui`. El idioma es el del documento, o el de `ui.locale`.
	 */
	readonly messages?: Readonly<Record<string, Partial<UIMarkdownEditorMessages>>>
}

function assertObject(value: unknown, name: string): asserts value is Record<string, unknown> {
	if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`editor: ${name} must be an object`)
}

/** The canonical form of a language tag, the one that UI looks for: `EN` is `en` and `pt-br` is `pt-BR`. */
function canonicalLocale(locale: string): string {
	try {
		return Intl.getCanonicalLocales(locale)[0]!
	} catch (cause) {
		throw new TypeError(`editor: invalid locale ${locale} in messages`, { cause })
	}
}

/** Checks the options, which are plain values that reach the browser, and returns the texts by canonical locale. */
export function resolveMessages(options: EditorModuleOptions): EditorMessageOverrides {
	for (const key of Object.keys(options)) if (key !== 'messages') throw new TypeError(`editor: unknown option ${key}`)
	if (options.messages === undefined) return {}
	assertObject(options.messages, 'messages')
	const resolved: Record<string, Partial<UIMarkdownEditorMessages>> = {}
	for (const [locale, texts] of Object.entries(options.messages)) {
		const canonical = canonicalLocale(locale)
		// `EN` and `en` are one language: only one of them could win.
		if (Object.hasOwn(resolved, canonical)) throw new TypeError(`editor: locale ${canonical} is repeated in messages`)
		assertObject(texts, `messages.${locale}`)
		for (const [key, text] of Object.entries(texts)) {
			if (!Object.hasOwn(spanish, key)) throw new TypeError(`editor: unknown message messages.${locale}.${key}`)
			if (typeof text !== 'string' || !text.trim()) throw new TypeError(`editor: messages.${locale}.${key} must be a non-empty string`)
		}
		resolved[canonical] = texts
	}
	return resolved
}
