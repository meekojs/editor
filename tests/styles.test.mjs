// The editor paints with the classes and the variables of the installed @meekojs/ui, whose sheets are not of this package.
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { uiRoot } from '../scripts/meeko-package.mjs'

const component = fileURLToPath(new URL('../src/app/components/MarkdownEditor/', import.meta.url))

/** The text of the files of a folder with some extension, one after the other and without the comments of CSS. */
const textOf = (folder, extension) =>
	readdirSync(folder, { recursive: true })
		.filter((file) => extension.test(file))
		.map((file) => readFileSync(join(folder, file), 'utf8'))
		.join('\n')
		.replace(/\/\*[\s\S]*?\*\//g, '')

const matches = (text, pattern) => new Set(Array.from(text.matchAll(pattern), ([, name]) => name))

const uiSheets = textOf(join(uiRoot, 'src/app/styles'), /\.css$/)
const ownSheets = textOf(component, /\.css$/)
const template = readFileSync(join(component, 'Index.meeko'), 'utf8')

test('each class of the template has its rule, here or in the shared sheets of UI', () => {
	const styled = matches(ownSheets + uiSheets, /\.(ui-[\w-]+)/g)
	const written = matches(template.slice(template.indexOf('<template>')), /\b(ui-[\w-]+)/g)
	assert.ok(written.has('ui-field') && written.has('ui-segmented'))
	assert.deepEqual(
		[...written].filter((name) => !styled.has(name)),
		[],
	)
})

test('each variable of UI that the editor reads is declared by UI', () => {
	const declared = matches(uiSheets + ownSheets, /(--[\w-]+)\s*:/g)
	// What the app may set, with its value in the same place.
	declared.add('--editor-height')
	const read = matches(ownSheets + textOf(component, /\.ts$/), /var\((--[\w-]+)/g)
	assert.ok(read.has('--color-text') && read.has('--size-control'))
	assert.deepEqual(
		[...read].filter((name) => !declared.has(name)),
		[],
	)
})

test('its rules go in the layers of UI, whose order it declares first', () => {
	const theme = readFileSync(join(component, 'theme.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
	assert.match(theme, /^\s*@import '@meekojs\/ui\/styles\/layers\.css';/)
	assert.match(readFileSync(join(uiRoot, 'src/app/styles/layers.css'), 'utf8'), /@layer [^;]*\bui\.components\b/)
})
