// Saving by blocks without a browser, over the real documents in `tests/fixtures/markdown/`, with remark in the place of
// Crepe: editor.e2e.mjs does it with Crepe.
import assert from 'node:assert/strict'
import test from 'node:test'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkStringify from 'remark-stringify'
import { unified } from 'unified'

import { createMarkdownSplicer, splitMarkdownSource } from '../dist/index.js'
import { assertOneBlockChanged, documents, parse } from './helpers/documents.mjs'

// The options of the recipe in src/app/components/MarkdownEditor/internal/crepe.ts.
const serializer = unified().use(remarkParse).use(remarkGfm).use(remarkStringify, { bullet: '-', bulletOther: '*', emphasis: '_', strong: '*', fence: '`', fences: true, rule: '-', listItemIndent: 'one', incrementListMarker: true })
const serialize = (markdown) => serializer.stringify(serializer.parse(markdown))

/** A document with its head, its body, its serialization and the blocks of that one. */
function prepared({ file, source }) {
	const { head, body } = splitMarkdownSource(source)
	const baseline = serialize(body)
	return { file, head, body, baseline, splicer: createMarkdownSplicer(parse, body, baseline), blocks: parse(baseline).children }
}

/** The blocks of `baseline` of a kind, with the text of each. */
const blocksOfType = ({ baseline, blocks }, type) => blocks.filter((node) => node.type === type).map((node) => ({ start: node.position.start.offset, end: node.position.end.offset, text: baseline.slice(node.position.start.offset, node.position.end.offset) }))

const replaced = (baseline, { start, end }, text) => baseline.slice(0, start) + text + baseline.slice(end)

test('a head and a body add up to the file, with line breaks as the hash of a revision reads them', () => {
	assert.deepEqual(splitMarkdownSource('---\ntitle: a\n---\n\n# a\n'), { head: '---\ntitle: a\n---\n\n', body: '# a\n' })
	assert.deepEqual(splitMarkdownSource('# a\n'), { head: '', body: '# a\n' })
	assert.deepEqual(splitMarkdownSource('---\r\ntitle: a\r\n---\r\n# a\r\n'), { head: '---\ntitle: a\n---\n', body: '# a\n' })
	for (const { file, source } of documents()) {
		const { head, body } = splitMarkdownSource(source)
		assert.equal(head + body, source.replace(/\r\n?/g, '\n'), file)
	}
})

test('without an edit every Markdown fixture comes back byte by byte, and its blocks match', () => {
	const all = documents()
	assert.ok(all.length > 40, 'the real documents')
	for (const document of all) {
		const { file, body, baseline, splicer } = prepared(document)
		assert.equal(splicer.aligned, true, file)
		assert.equal(splicer.splice(baseline), body, file)
	}
})

test('an edit of one block leaves the bytes of the others, in every Markdown fixture', () => {
	const counts = { paragraph: 0, table: 0, code: 0, list: 0, inserted: 0, removed: 0 }
	for (const document of documents()) {
		const current = prepared(document)
		const { file, body, baseline, splicer } = current
		const edit = (kind, text) => {
			counts[kind]++
			return splicer.splice(text)
		}
		const [paragraph] = blocksOfType(current, 'paragraph')
		const [table] = blocksOfType(current, 'table')
		const [code] = blocksOfType(current, 'code').filter((block) => /^```\w+ \S/.test(block.text))
		const [list] = blocksOfType(current, 'list')
		if (paragraph) assertOneBlockChanged(body, edit('paragraph', replaced(baseline, paragraph, `${paragraph.text} X`)), `${file}: paragraph`)
		if (table) assertOneBlockChanged(body, edit('table', replaced(baseline, table, table.text.replace(/ \|\n/, ' X |\n'))), `${file}: table`)
		if (code) {
			const after = edit('code', replaced(baseline, code, code.text.replace(/\n```$/, '\n// X\n```')))
			assertOneBlockChanged(body, after, `${file}: code`)
			assert.ok(after.includes(code.text.split('\n')[0]), `${file}: the meta of the block`)
		}
		if (list) assertOneBlockChanged(body, edit('list', replaced(baseline, list, list.text.replace(/\n|$/, ' X$&'))), `${file}: list`)
		if (paragraph) {
			const inserted = edit('inserted', `${baseline.slice(0, paragraph.end)}\n\nNuevo párrafo.${baseline.slice(paragraph.end)}`)
			assert.equal(inserted.replace('Nuevo párrafo.\n\n', '').length, body.length, `${file}: only the new paragraph, followed by a blank line`)
			const removed = edit('removed', baseline.slice(0, paragraph.start) + baseline.slice(paragraph.end).replace(/^\n+/, ''))
			assert.ok(removed.length < body.length, `${file}: a removal only removes`)
		}
	}
	for (const [kind, count] of Object.entries(counts)) assert.ok(count > 5, `${kind} ran over real documents: ${count}`)
})

test('undoing an edit gives the original back, and a document without blocks in common is refused', () => {
	const body = '| a |\n|---|\n| b |\n\nHola  \nmundo\n'
	const baseline = '| a |\n| - |\n| b |\n\nHola\\\nmundo\n'
	const splicer = createMarkdownSplicer(parse, body, baseline)
	assert.equal(splicer.splice(baseline), body)
	assert.equal(splicer.splice('| a |\n| - |\n| c |\n\nHola\\\nmundo\n'), '| a |\n| - |\n| c |\n\nHola  \nmundo\n')
	assert.equal(splicer.splice('| a |\n| - |\n| b |\n\nAdiós\n'), '| a |\n|---|\n| b |\n\nAdiós\n')
	assert.equal(splicer.splice('Primero\n\n| a |\n| - |\n| b |\n\nHola\\\nmundo\n'), 'Primero\n\n| a |\n|---|\n| b |\n\nHola  \nmundo\n')
	const refused = createMarkdownSplicer(parse, 'uno\n\ndos\n', 'uno dos\n')
	assert.equal(refused.aligned, false)
	assert.equal(refused.splice('uno dos tres\n'), null)
	assert.throws(() => createMarkdownSplicer(() => ({ children: [{}] }), 'a', 'a'), /offsets/)
})
