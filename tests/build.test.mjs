// The package in an app as npm gives it, compiled: its types, and what each half of a production build carries.
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import { join, posix } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { meekoCli, meekoRoot, uiRoot, viteRoot } from '../scripts/meeko-package.mjs'
import { createFixture } from '../scripts/test-support/fixture.ts'

const packageRoot = fileURLToPath(new URL('../', import.meta.url))

const page = `<script lang="ts">
	const text = signal('# Hola')
	const mode = signal<UIMarkdownEditorMode>('visual')
</script>

<template>
	<UIMarkdownEditor label="Contenido" model="text" model:mode="mode">
		<snippet name="tools">Guardado</snippet>
	</UIMarkdownEditor>
</template>
`

/** The text of the files of a folder with some extension, by its path. */
async function filesOf(folder, extension) {
	const files = (await readdir(folder, { recursive: true })).filter((file) => extension.test(file))
	return new Map(await Promise.all(files.map(async (file) => [file.replaceAll('\\', '/'), await readFile(join(folder, file), 'utf8')])))
}

test('an app with the editor: its types pass, Crepe goes in a chunk of the browser and the server has none', async (context) => {
	const { root } = await createFixture(context, join(packageRoot, '.meeko'), 'build-', {
		files: {
			'package.json': JSON.stringify({ name: 'editor-build', private: true, type: 'module', dependencies: { '@meekojs/editor': '*', '@meekojs/meeko': '*', '@meekojs/ui': '*' } }),
			'meeko.config.mjs': "export default { modules: ['@meekojs/ui', '@meekojs/editor'], server: { adapter: 'node' } }\n",
			'app/pages/index.meeko': page.replace('<script lang="ts">', '<script lang="ts">\n\timport type { UIMarkdownEditorMode } from \'@meekojs/editor\'\n'),
		},
		links: { '@meekojs/editor': packageRoot, '@meekojs/meeko': meekoRoot, '@meekojs/ui': uiRoot, vite: viteRoot },
	})
	const meeko = (command) => promisify(execFile)(process.execPath, [meekoCli, command, '.'], { cwd: root, windowsHide: true, maxBuffer: 16 * 1024 * 1024 })
	await meeko('check')
	await meeko('build')
	const output = join(root, '.meeko', 'output', 'node')
	const scripts = await filesOf(output, /\.m?js$/)
	const holding = (text) => [...scripts.keys()].filter((file) => scripts.get(file).includes(text))
	const crepe = holding('ProseMirror')
	assert.ok(crepe.length)
	assert.ok(
		crepe.every((file) => file.startsWith('client/')),
		crepe.join(),
	)
	// What the browser downloads with the component: the files it imports without `import()`, and those of these.
	const [component] = holding('ui-markdown-editor__marker').filter((file) => file.startsWith('client/'))
	const loaded = new Set([component])
	for (const file of loaded) for (const [, name] of scripts.get(file).matchAll(/(?:from|import)\s*["'`]\.\/([^"'`]+)["'`]/g)) loaded.add(posix.join(posix.dirname(file), name))
	assert.ok(loaded.size > 1)
	assert.deepEqual(
		crepe.filter((file) => loaded.has(file)),
		[],
	)
	const styles = [...(await filesOf(output, /\.css$/)).values()].join('\n')
	assert.match(styles, /\.ui-markdown-editor__surface/)
	assert.match(styles, /\.ui-focus-ring/)
})
