// The light half of `@meekojs/editor`: no Crepe here. The component loads its internal/crepe with `import()`
// in the browser, and the module that registers it is `@meekojs/editor/module`.
export { createMarkdownSplicer, splitMarkdownSource } from './app/components/MarkdownEditor/logic'
export type { MarkdownBlockNode, MarkdownBlockParser, MarkdownSource, MarkdownSplicer } from './app/components/MarkdownEditor/logic'
export type { UIMarkdownEditorMode, UIMarkdownEditorProps } from './app/components/MarkdownEditor/types'
