import { fileURLToPath, pathToFileURL } from 'node:url'

/*
 * The installed packages that the build and the tests use: the only place that knows where their files are.
 */

const folderOf = (specifier) => fileURLToPath(new URL('.', import.meta.resolve(specifier)))

/** The folder of `@meekojs/meeko`, to link it in the `node_modules` of a fixture. */
export const meekoRoot = fileURLToPath(new URL('..', import.meta.resolve('@meekojs/meeko')))

/** Its command, to run it with `process.execPath`. */
export const meekoCli = fileURLToPath(new URL('./cli.js', import.meta.resolve('@meekojs/meeko')))

/** The folder of `@meekojs/ui`, to link it in a fixture and to read its sheets. */
export const uiRoot = folderOf('@meekojs/ui/package.json')

/** The folder of the Vite that Meeko works with, to link it in a fixture. */
export const viteRoot = folderOf('vite/package.json')

/** The TypeScript compiler of this package, to run it with `process.execPath`. */
export const tsc = fileURLToPath(new URL('bin/tsc', import.meta.resolve('typescript/package.json')))

/** Imports Vite as a fixture that links it does. */
export const importVite = () => import(pathToFileURL(`${viteRoot}/dist/node/index.js`).href)
