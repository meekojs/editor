// api.json, which the documentation reads, is written by hand: it says what the sources say.
import ts from '@typescript/typescript6'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const { version, components } = JSON.parse(read('api.json'))
const component = components.UIMarkdownEditor

const source = ts.createSourceFile('types.ts', read('src/app/components/MarkdownEditor/types.ts'), ts.ScriptTarget.Latest, true)
const template = read('src/app/components/MarkdownEditor/Index.meeko')
const alias = (name) => source.statements.find((node) => ts.isTypeAliasDeclaration(node) && node.name.text === name)

/** The text of a JSDoc, with the lines of each paragraph together. */
const documentation = (node) =>
	ts
		.getTextOfJSDocComment(node.jsDoc.at(-1).comment)
		.split(/\n\s*\n/)
		.map((paragraph) => paragraph.replaceAll(/\s*\n\s*/g, ' ').trim())
		.join('\n\n')

const literals = (union) => union.types.map((node) => node.literal.text)

test('api.json has the version of the package and the only component', () => {
	assert.equal(version, JSON.parse(read('package.json')).version)
	assert.deepEqual(Object.keys(components), ['UIMarkdownEditor'])
	assert.equal(component.module, '@meekojs/editor')
})

test('api.json has the props of UIMarkdownEditorProps with their documentation', () => {
	const [, props] = alias('UIMarkdownEditorProps').type.typeArguments
	assert.equal(component.notes, documentation(alias('UIMarkdownEditorProps')))
	assert.deepEqual(
		component.props.map(({ control: _control, ...prop }) => prop),
		props.members.map((member) => ({ name: member.name.text, type: member.type.getText(source), description: documentation(member), ...(member.questionToken ? {} : { required: true }) })),
	)
})

test('api.json has the parts, each with its class in the template', () => {
	const [parts] = alias('UIMarkdownEditorProps').type.typeArguments
	assert.deepEqual(
		component.parts.map(({ name }) => name),
		literals(parts),
	)
	for (const { name, class: className } of component.parts) assert.match(template, new RegExp(`['" ]${className}\\b[^\\]]*props\\.ui\\?\\.${name}\\b`), name)
})

test('api.json has the models, the snippets and the public variable', () => {
	assert.deepEqual(
		component.models.map((model) => model.name),
		Array.from(template.matchAll(/defineModel<[^>]+>\((?:'(\w+)')?/g), ([, name]) => (name ? `model:${name}` : 'model')),
	)
	assert.deepEqual(component.models.find(({ name }) => name === 'model:mode').options, literals(alias('UIMarkdownEditorMode').type))
	for (const { name, description } of component.snippets) assert.match(template, new RegExp(`/\\*\\* ${RegExp.escape(description)} \\*/\\s*${name}\\?: \\[\\]`))
	for (const { name, default: value } of component.variables) assert.ok(read('src/app/components/MarkdownEditor/theme.css').includes(`var(${name}, ${value})`), name)
})
