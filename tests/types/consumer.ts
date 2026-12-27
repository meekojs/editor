import type { MarkdownBlockParser, UIMarkdownEditorMode, UIMarkdownEditorProps } from '@meekojs/editor'
import type { EditorModuleOptions } from '@meekojs/editor/module'

import { createMarkdownSplicer, splitMarkdownSource } from '@meekojs/editor'
import { defineMeekoConfig } from '@meekojs/meeko/framework'

export default defineMeekoConfig({ modules: ['@meekojs/ui', '@meekojs/editor'], editor: { messages: { es: { placeholder: 'Escribe la entrada' } } } })

// @ts-expect-error: there is no such text.
export const unknownText: EditorModuleOptions = { messages: { es: { codigo: 'Texto' } } }

export const props: UIMarkdownEditorProps = { label: 'Contenido', ui: { bar: 'post-bar' } }
// @ts-expect-error: the label names the editing area.
export const unnamed: UIMarkdownEditorProps = { readonly: true }
// @ts-expect-error: there are two modes.
export const mode: UIMarkdownEditorMode = 'preview'

declare const parse: MarkdownBlockParser
export const saved: string | null = createMarkdownSplicer(parse, splitMarkdownSource('# Hola\n').body, '# Hola\n').splice('# Adiós\n')
