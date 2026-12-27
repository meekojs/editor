import { defineEslint } from '@meekojs/eslint-plugin'

/** A pattern of `no-restricted-imports`. */
type ImportPattern = { message: string } & ({ group: string[] } | { regex: string })

/** What no source of the package can import, with what its folder adds: a rule of ESLint replaces the previous one for a file, it does not add to it. */
const restrictedImports = (...patterns: ImportPattern[]): [severity: 'error', options: { patterns: ImportPattern[] }] => [
	'error',
	{
		patterns: [
			{
				group: ['./*.js', './**/*.js', '../*.js', '../**/*.js'],
				message: 'Use extensionless relative imports in TypeScript source; the build adds ESM extensions.',
			},
			{
				group: ['@meekojs/editor', '@meekojs/editor/*'],
				message: 'The package does not import itself: use the relative path.',
			},
			...patterns,
		],
	},
]

/** Unused bindings are errors, but a leading underscore marks a deliberately ignored one: callback parameters required by a signature, catch bindings. */
const unusedVars: [severity: 'error', options: Record<string, boolean | string>] = ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_', ignoreRestSiblings: true }]

export default defineEslint(
	{
		// Its rule reports the parameters of a function type as unused (meekojs/meeko#955): `unusedVars` goes to the rules it replaces.
		unusedImports: false,
		rules: {
			// Only imports are kept in order: the rest of the preset would reorder code whose order has a meaning.
			'perfectionist/sort-exports': 'off',
			'perfectionist/sort-heritage-clauses': 'off',
			'perfectionist/sort-interfaces': 'off',
			'perfectionist/sort-intersection-types': 'off',
			'perfectionist/sort-named-exports': 'off',
			'perfectionist/sort-object-types': 'off',
			'perfectionist/sort-objects': 'off',
			'perfectionist/sort-union-types': 'off',
		},
		ignores: ['**/dist/**', '**/node_modules/**', '**/.meeko/**', '.claude/**', '.codex/**', '.worktrees/**', '.serena/**', '**/*.d.meeko.ts', 'tests/fixtures/markdown/**'],
	},
	{
		name: 'meeko-editor/defaults',
		rules: { 'no-console': ['error', { allow: ['warn', 'error'] }] },
	},
	{
		// typescript-eslint only registers its plugin for these files, so its rules cannot go above.
		name: 'meeko-editor/typescript',
		files: ['**/*.{ts,meeko}'],
		rules: {
			'@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'always' }],
			'@typescript-eslint/no-unused-vars': unusedVars,
		},
	},
	{
		name: 'meeko-editor/sources',
		files: ['src/**/*.{ts,meeko}'],
		rules: {
			// The classes are of the sheets of the package and of `@meekojs/ui`, not of Tailwind: `tests/styles.test.mjs` checks that each one exists.
			'meeko/no-dynamic-class': 'off',
			'no-restricted-imports': restrictedImports(),
		},
	},
	{
		name: 'meeko-editor/app',
		files: ['src/app/**/*.{ts,meeko}'],
		rules: {
			'no-restricted-imports': restrictedImports({
				regex: '^node:|^(?:\\.\\./)+(?:index|module|options)$',
				message: 'src/app runs in the browser: the module and its options are for Node, and the entry only exports.',
			}),
		},
	},
	{
		name: 'meeko-editor/module',
		files: ['src/{module,options}.ts'],
		rules: {
			'no-restricted-imports': restrictedImports({
				regex: '/app/(?!messages/(?:es|en|types)$)',
				message: 'The module runs in Node, when it reads meeko.config.ts: from the app it only takes the texts and their types.',
			}),
		},
	},
	{
		name: 'meeko-editor/scripts',
		files: ['scripts/**'],
		rules: { 'no-console': 'off' },
	},
	{
		name: 'meeko-editor/javascript',
		files: ['**/*.mjs'],
		rules: { 'no-unused-vars': unusedVars },
	},
)
