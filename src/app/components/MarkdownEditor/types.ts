import type { UIPartProps } from '@meekojs/ui/runtime'

/**
 * Cómo se edita el Markdown en `<UIMarkdownEditor>`: `visual` es Crepe y `code`, el texto tal cual.
 *
 * @since 1.0.0
 * @example
 * ```ts
 * import type { UIMarkdownEditorMode } from '@meekojs/editor'
 *
 * const mode: UIMarkdownEditorMode = 'code'
 * ```
 */
export type UIMarkdownEditorMode = 'code' | 'visual'

/**
 * Un editor de Markdown con dos modos: visual, para escribir viendo el formato, y código, el texto tal cual. Para
 * mostrar Markdown ya escrito, `<UIProse>`; para texto sin formato, `<UITextarea>`.
 *
 * Lo registra `@meekojs/editor`, que necesita también `@meekojs/ui`. El texto va en `model` y el modo en `model:mode`,
 * que empieza en `visual`.
 *
 * El modo visual necesita JavaScript: el servidor pinta su hueco de carga. Guarda sin reescribir los bloques que no has
 * tocado; si un texto no se puede editar así, o el editor no carga, pasa a código y lo dice. Las imágenes pegadas no se
 * insertan.
 *
 * **Accesibilidad.** `label` es la etiqueta visible y nombra el área de edición, y `describedBy`, su descripción. El
 * modo se elige con dos botones con `aria-pressed`.
 *
 * @since 1.0.0
 * @example
 * ```ts
 * import type { UIMarkdownEditorProps } from '@meekojs/editor'
 *
 * const props: UIMarkdownEditorProps = { id: 'body', label: 'Contenido', readonly: true }
 * ```
 */
export type UIMarkdownEditorProps = UIPartProps<
	'base' | 'bar' | 'label' | 'tools' | 'modes' | 'mode' | 'notice' | 'surface' | 'marker' | 'markerText' | 'markerLine' | 'host' | 'code',
	{
		/** Nombre accesible y etiqueta visible del editor. */
		label: string
		/** `id` del área de texto del modo código. */
		id?: string
		/** Se puede leer y seleccionar, pero no cambiar. */
		readonly?: boolean
		/** Como `readonly`, y además se ve deshabilitado. */
		disabled?: boolean
		/** `id` del texto que describe el editor, como el de `<UIField>`. */
		describedBy?: string
		/** Texto del documento vacío, si no se quiere el de `editor.messages`. */
		placeholder?: string
		/** Clases adicionales del elemento raíz; equivale a `ui.base`. */
		class?: string
	}
>
