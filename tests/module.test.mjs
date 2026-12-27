// What the module registers in an app, its options and what each half of the package loads.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { english } from '../dist/app/messages/en.js'
import { spanish } from '../dist/app/messages/es.js'
import { resolveEditorMessages } from '../dist/app/messages/resolve.js'
import editorModule from '../dist/module.js'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))

/** Runs the setup of the module in an app and returns what it added. */
function register({ dev = false, modules = ['@meekojs/ui', '@meekojs/editor'], options = {} } = {}) {
	const path = (file) => fileURLToPath(file).replaceAll('\\', '/')
	const added = { components: [], stylesheets: [], vitePlugins: [], plugins: [] }
	editorModule.setup(options, {
		dev,
		config: { modules },
		addComponentsDir: (directory, settings) => added.components.push([path(directory), settings]),
		addStylesheet: (file) => added.stylesheets.push(path(file)),
		addVitePlugin: (plugin) => added.vitePlugins.push(plugin),
		addPlugin: ({ src, options: config }) => added.plugins.push([path(src), config]),
	})
	return added
}

for (const [dev, folder, plugin] of [
	[false, 'dist', 'messages.js'],
	[true, 'src', 'messages.ts'],
]) {
	test(`it registers only UIMarkdownEditor, from ${folder}/ ${dev ? 'in meeko dev with the package linked' : 'in a build'}`, () => {
		const { components, stylesheets, plugins } = register({ dev, options: { messages: { es: { code: 'Texto' } } } })
		assert.equal(components.length, 1)
		const [directory, settings] = components[0]
		assert.ok(directory.endsWith(`/${folder}/app/components`), directory)
		assert.deepEqual(settings, { prefix: 'UI', exclude: ['**/internal/**'], rename: { 'MarkdownEditor/Index': 'UIMarkdownEditor' }, generateTypesInDev: dev })
		assert.match(stylesheets.join(), /\/src\/app\/components\/MarkdownEditor\/theme\.css$/)
		assert.ok(plugins[0][0].endsWith(`/${folder}/app/plugins/${plugin}`), plugins[0][0])
	})
}

test('Vite prepares what the chunk imports from the dependencies of the package, all of them', async () => {
	const { define, optimizeDeps } = register().vitePlugins[0].config()
	assert.equal(define.__VUE_OPTIONS_API__, 'false')
	const chunk = await readFile(`${dist}app/components/MarkdownEditor/internal/crepe.js`, 'utf8')
	const imported = new Set(Array.from(chunk.matchAll(/(?:from |import\()"(@(?:milkdown|codemirror|lezer)\/[^"]+)"/g), ([, name]) => name))
	assert.deepEqual([...optimizeDeps.include].sort(), Array.from(imported, (name) => `@meekojs/editor > ${name}`).sort())
})

test('the module of UI with the same component is an error that says which one to remove', () => {
	assert.throws(() => register({ modules: ['@meekojs/ui', '@meekojs/ui/editor', '@meekojs/editor'] }), /remove "@meekojs\/ui\/editor" from modules/)
})

test('editor.messages reaches the app by canonical locale, and without it there is no plugin', () => {
	assert.deepEqual(register().plugins, [])
	assert.deepEqual(register({ options: { messages: { 'pt-br': { code: 'Código-fonte' } } } }).plugins[0][1], { 'pt-BR': { code: 'Código-fonte' } })
})

for (const [name, options, expected] of [
	['an unknown option', { locale: 'es' }, /unknown option locale/],
	['a list of texts', { messages: [] }, /messages must be an object/],
	['a language that is not a tag', { messages: { en_US: {} } }, /invalid locale en_US/],
	['a language twice', { messages: { en: {}, EN: {} } }, /locale en is repeated/],
	['an unknown text', { messages: { es: { codigo: 'Texto' } } }, /unknown message messages\.es\.codigo/],
	['an empty text', { messages: { es: { code: ' ' } } }, /messages\.es\.code must be a non-empty string/],
]) {
	test(`editor rejects ${name}`, () => {
		assert.throws(() => register({ options }), expected)
	})
}

test('each language of the package has every text, translated', () => {
	assert.deepEqual(Object.keys(english).sort(), Object.keys(spanish).sort())
	const same = Object.keys(spanish).filter((key) => spanish[key] === english[key])
	assert.deepEqual(same, ['visual'])
})

test('the strongest locale wins, and in each one the app wins over the package', () => {
	const overrides = { en: { code: 'Source' }, es: { code: 'Texto', copy: 'Copiar el código' }, fr: { visual: 'Visuel' } }
	assert.equal(resolveEditorMessages(['en', 'es'], overrides).code, 'Source')
	assert.equal(resolveEditorMessages(['en', 'es'], overrides).copy, 'Copy')
	const french = resolveEditorMessages(['fr', 'es'], overrides)
	assert.deepEqual([french.visual, french.code, french.loading], ['Visuel', 'Texto', spanish.loading])
})

test('only the chunk of the editor imports Crepe, and only with import() from the browser', async () => {
	const files = (await readdir(dist, { recursive: true })).filter((file) => /\.(?:js|meeko)$/.test(file)).map((file) => file.replaceAll('\\', '/'))
	const importers = []
	for (const file of files) if (/from "@(?:milkdown|codemirror|lezer)\/|import "@milkdown\//.test(await readFile(`${dist}${file}`, 'utf8'))) importers.push(file)
	assert.deepEqual(importers, ['app/components/MarkdownEditor/internal/crepe.js'])
	assert.match(await readFile(`${dist}app/components/MarkdownEditor/internal/load.js`, 'utf8'), /import\.meta\.env\.SSR \? null : \(\) => import\("\.\/crepe\.js"\)/)
	assert.doesNotMatch(await readFile(`${dist}app/components/MarkdownEditor/Index.meeko`, 'utf8'), /^\s*import (?!type ).*crepe['"]|import\(['"][^'"]*crepe/m)
	assert.doesNotMatch(await readFile(`${dist}index.js`, 'utf8'), /crepe|milkdown/)
})
