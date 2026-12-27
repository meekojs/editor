import { execFile } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

import { tsc } from '../scripts/meeko-package.mjs'

test('consumer types: the entry, the props and the typed editor key of the configuration', async () => {
	// Every @ts-expect-error must be used: an unused one fails the check (TS2578).
	await promisify(execFile)(process.execPath, [tsc, '--ignoreConfig', '--noEmit', '--strict', '--skipLibCheck', '--module', 'nodenext', '--target', 'es2022', '--types', 'node', fileURLToPath(new URL('./types/consumer.ts', import.meta.url))], { cwd: fileURLToPath(new URL('..', import.meta.url)), windowsHide: true })
})
