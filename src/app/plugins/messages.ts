import { definePlugin } from '@meekojs/meeko/framework'

import type { EditorMessageOverrides } from '../messages/types'

import { editorMessagesKey } from '../messages/resolve'

export default definePlugin<EditorMessageOverrides>((app, messages) => {
	app.provide(editorMessagesKey, messages)
})
