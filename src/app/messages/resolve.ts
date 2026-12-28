import type { ContextKey } from '@meekojs/meeko'

import { createContext, inject } from '@meekojs/meeko'
import { uiMessagesKey, useUIMessages } from '@meekojs/ui/runtime'

import type { EditorMessageOverrides, UIMarkdownEditorMessages } from './types'

import { english } from './en'
import { spanish } from './es'

/** What `editor.messages` says, which the plugin of the module publishes. */
export const editorMessagesKey: ContextKey<EditorMessageOverrides> = createContext<EditorMessageOverrides>('@meekojs/editor/messages')

/** The texts that come with the package. Spanish is complete and the last fallback of every locale. */
const builtinMessages: EditorMessageOverrides = { es: spanish, en: english }

const own = (messages: EditorMessageOverrides | undefined, locale: string): Partial<UIMarkdownEditorMessages> | undefined => (messages && Object.hasOwn(messages, locale) ? messages[locale] : undefined)

/** The texts for some locales, the strongest first: those of the app win over those of the package in the same locale. */
export function resolveEditorMessages(locales: readonly string[], overrides?: EditorMessageOverrides): UIMarkdownEditorMessages {
	return Object.assign({}, spanish, ...locales.toReversed().flatMap((locale) => [own(builtinMessages, locale), own(overrides, locale)]))
}

/** What a plugin publishes, which only does it for an app that configures it. */
function optional<T>(key: ContextKey<T>): T | undefined {
	try {
		return inject(key)
	} catch {
		return undefined
	}
}

/** `es-PE` also speaks `es`. */
const withLanguage = (locale: string): readonly string[] => [locale, locale.split('-')[0]!]

/** The texts for the current document, read once in the setup of the component: its locale never changes without a new document. */
export function useEditorMessages(): UIMarkdownEditorMessages {
	const fallback = optional(uiMessagesKey)?.locale
	const locales = [useUIMessages().locale, ...(fallback ? Intl.getCanonicalLocales(fallback) : [])]
	return resolveEditorMessages([...new Set(locales.flatMap(withLanguage))], optional(editorMessagesKey))
}
